use app::models::{Customer, Motorcycle, User, Workshop};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_cannot_access_motorcycle_routes(app: Application) {
    app.get("/motor").await.assert_redirect_to("/login");
    app.get("/motor/tambah").await.assert_redirect_to("/login");
    app.post("/motor").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn creating_motorcycle_normalizes_plate_and_whatsapp(app: Application) -> laravel::Result<()> {
    let user = User::factory().staff().create().await?;

    let response = app
        .post("/motor")
        .acting_as(&user)
        .form([
            ("customer_name", "Rina Contoh"),
            ("whatsapp", "0812-3456-7890"),
            ("plate", " b 4321 xyz "),
            ("brand_model", "Honda Vario 160"),
        ])
        .await;

    let motorcycle = Motorcycle::query()
        .filter(Motorcycle::workshop_id.eq(user.workshop_id) & Motorcycle::plate.eq("B4321XYZ"))
        .first()
        .await?
        .expect("motorcycle should be saved");

    response.assert_redirect_to(format!("/motor/{}", motorcycle.id));

    app.assert_database_has(
        "customers",
        json!({
            "workshop_id": user.workshop_id,
            "name": "Rina Contoh",
            "whatsapp": "6281234567890",
        }),
    )
    .await;

    app.assert_database_has(
        "motorcycles",
        json!({
            "workshop_id": user.workshop_id,
            "plate": "B4321XYZ",
            "brand_model": "Honda Vario 160",
        }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn duplicate_plate_in_same_workshop_is_rejected(app: Application) -> laravel::Result<()> {
    let workshop = Workshop::factory().create().await?;
    let user = User::factory().staff().for_(User::workshop, &workshop).create().await?;
    let customer = Customer::factory().for_(Customer::workshop, &workshop).create().await?;

    create!(Motorcycle {
        workshop: &workshop,
        customer: &customer,
        plate: "B1111AAA",
        brand_model: "Honda Beat",
    })
    .await?;

    app.post("/motor")
        .from("/motor/tambah")
        .acting_as(&user)
        .form([
            ("customer_name", "Orang Lain"),
            ("whatsapp", "081300000111"),
            ("plate", "b 1111 aaa"),
            ("brand_model", "Yamaha Mio"),
        ])
        .await
        .assert_redirect_back_with_errors(&["plate"]);

    Ok(())
}

#[laravel::test]
async fn same_plate_is_allowed_in_different_workshop(app: Application) -> laravel::Result<()> {
    let workshop_a = Workshop::factory().create().await?;
    let workshop_b = Workshop::factory().create().await?;
    let user_b = User::factory()
        .staff()
        .for_(User::workshop, &workshop_b)
        .create()
        .await?;
    let customer_a = Customer::factory()
        .for_(Customer::workshop, &workshop_a)
        .create()
        .await?;

    create!(Motorcycle {
        workshop: &workshop_a,
        customer: &customer_a,
        plate: "B2222BBB",
        brand_model: "Honda Beat",
    })
    .await?;

    app.post("/motor")
        .acting_as(&user_b)
        .form([
            ("customer_name", "Pelanggan B"),
            ("whatsapp", "+62 813-0000-0222"),
            ("plate", "b 2222 bbb"),
            ("brand_model", "Honda Beat"),
        ])
        .await
        .assert_redirect();

    app.assert_database_has(
        "motorcycles",
        json!({
            "workshop_id": workshop_b.id,
            "plate": "B2222BBB",
        }),
    )
    .await;

    Ok(())
}

#[laravel::test]
async fn invalid_whatsapp_number_is_rejected(app: Application) -> laravel::Result<()> {
    let user = User::factory().staff().create().await?;

    app.post("/motor")
        .from("/motor/tambah")
        .acting_as(&user)
        .form([
            ("customer_name", "Pelanggan Contoh"),
            ("whatsapp", "12345"),
            ("plate", "B3333CCC"),
            ("brand_model", "Yamaha NMAX"),
        ])
        .await
        .assert_redirect_back_with_errors(&["whatsapp"]);

    Ok(())
}

#[laravel::test]
async fn search_ignores_spaces_and_case_and_isolates_workshops(app: Application) -> laravel::Result<()> {
    let workshop_a = Workshop::factory().create().await?;
    let workshop_b = Workshop::factory().create().await?;

    let user_a = User::factory()
        .staff()
        .for_(User::workshop, &workshop_a)
        .create()
        .await?;

    let customer_a = Customer::factory()
        .for_(Customer::workshop, &workshop_a)
        .create()
        .await?;
    let customer_b = Customer::factory()
        .for_(Customer::workshop, &workshop_b)
        .create()
        .await?;

    let moto_a = create!(Motorcycle {
        workshop: &workshop_a,
        customer: &customer_a,
        plate: "D7788EFG",
        brand_model: "Yamaha Aerox",
    })
    .await?;

    let moto_b = create!(Motorcycle {
        workshop: &workshop_b,
        customer: &customer_b,
        plate: "D7788EFG",
        brand_model: "Honda PCX",
    })
    .await?;

    app.get("/motor?q=d%207788%20efg")
        .acting_as(&user_a)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Motorcycles/Index")
        .has_count("motorcycles", 1)
        .equals("motorcycles.0.id", moto_a.id)
        .equals("motorcycles.0.plate", "D7788EFG");

    // Cross-workshop detail view returns 404...
    app.get(format!("/motor/{}", moto_b.id))
        .acting_as(&user_a)
        .await
        .assert_not_found();

    // Own motorcycle detail view succeeds...
    app.get(format!("/motor/{}", moto_a.id))
        .acting_as(&user_a)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Motorcycles/Show")
        .equals("motorcycle.plate", "D7788EFG");

    Ok(())
}
