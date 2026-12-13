use app::models::{Customer, Motorcycle, Service, User, UserRole, Workshop};
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_cannot_access_staff_management(app: Application) {
    app.get("/staf").await.assert_redirect_to("/login");
    app.post("/staf").await.assert_redirect_to("/login");
    app.delete("/staf/1").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn staff_users_are_denied_from_managing_staff(app: Application) -> laravel::Result<()> {
    let workshop = Workshop::factory().create().await?;
    let staff = User::factory().staff().for_(User::workshop, &workshop).create().await?;
    let other_staff = User::factory().staff().for_(User::workshop, &workshop).create().await?;

    app.get("/staf").acting_as(&staff).await.assert_forbidden();

    app.post("/staf")
        .acting_as(&staff)
        .form([
            ("name", "Mekanik Baru"),
            ("email", "baru@contoh.test"),
            ("password", "sandi1234"),
        ])
        .await
        .assert_forbidden();

    app.delete(format!("/staf/{}", other_staff.id))
        .acting_as(&staff)
        .await
        .assert_forbidden();

    app.assert_model_exists(&other_staff).await;

    Ok(())
}

#[laravel::test]
async fn owner_can_list_create_and_delete_staff_within_own_workshop(app: Application) -> laravel::Result<()> {
    let workshop_a = Workshop::factory().create().await?;
    let workshop_b = Workshop::factory().create().await?;

    let owner_a = User::factory()
        .owner()
        .for_(User::workshop, &workshop_a)
        .create()
        .await?;
    let staff_b = User::factory()
        .staff()
        .for_(User::workshop, &workshop_b)
        .create()
        .await?;

    // Owner creates a new staff account...
    app.post("/staf")
        .acting_as(&owner_a)
        .form([
            ("name", "Doni Mekanik"),
            ("email", "DONI@CONTOH.TEST"),
            ("password", "mekanik123"),
        ])
        .await
        .assert_redirect_to("/staf");

    let created_staff = User::query()
        .filter(User::email.eq("doni@contoh.test"))
        .first()
        .await?
        .expect("staff user should exist");

    assert_eq!(created_staff.workshop_id, workshop_a.id);
    assert_eq!(created_staff.role, UserRole::Staff);

    // Created staff can log in...
    app.post("/login")
        .form([("email", "doni@contoh.test"), ("password", "mekanik123")])
        .await
        .assert_redirect_to("/")
        .assert_authenticated_as(&created_staff);

    // Duplicate email is rejected...
    app.post("/staf")
        .from("/staf")
        .acting_as(&owner_a)
        .form([
            ("name", "Duplikat"),
            ("email", "doni@contoh.test"),
            ("password", "mekanik123"),
        ])
        .await
        .assert_redirect_back_with_errors(&["email"]);

    // List only shows members from workshop A (owner + created staff)...
    app.get("/staf")
        .acting_as(&owner_a)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Staff/Index")
        .has_count("members", 2);

    // Owner cannot delete staff from another workshop (404)...
    app.delete(format!("/staf/{}", staff_b.id))
        .acting_as(&owner_a)
        .await
        .assert_not_found();
    app.assert_model_exists(&staff_b).await;

    // Owner cannot delete themselves (403)...
    app.delete(format!("/staf/{}", owner_a.id))
        .acting_as(&owner_a)
        .await
        .assert_forbidden();

    // Owner can delete staff without service history...
    app.delete(format!("/staf/{}", created_staff.id))
        .acting_as(&owner_a)
        .await
        .assert_redirect_to("/staf");
    app.assert_model_missing(&created_staff).await;

    Ok(())
}

#[laravel::test]
async fn staff_with_service_history_is_preserved_gracefully(app: Application) -> laravel::Result<()> {
    let workshop = Workshop::factory().create().await?;
    let owner = User::factory().owner().for_(User::workshop, &workshop).create().await?;
    let staff = User::factory().staff().for_(User::workshop, &workshop).create().await?;
    let customer = Customer::factory().for_(Customer::workshop, &workshop).create().await?;
    let motorcycle = Motorcycle::factory()
        .for_(Motorcycle::workshop, &workshop)
        .for_(Motorcycle::customer, &customer)
        .create()
        .await?;

    Service::factory()
        .for_(Service::workshop, &workshop)
        .for_(Service::motorcycle, &motorcycle)
        .for_(Service::user, &staff)
        .create()
        .await?;

    app.delete(format!("/staf/{}", staff.id))
        .acting_as(&owner)
        .await
        .assert_redirect_to("/staf");

    app.assert_model_exists(&staff).await;

    Ok(())
}
