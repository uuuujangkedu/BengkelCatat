use app::models::{
    Customer, CustomerPolicy, Motorcycle, MotorcyclePolicy, Service, ServicePolicy, User, UserPolicy, UserRole,
    Workshop,
};
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_are_redirected_to_login(app: Application) {
    app.get("/").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn users_can_login_and_logout(app: Application) -> laravel::Result<()> {
    let workshop = create!(Workshop {
        name: "Bengkel Maju Contoh",
        phone: "6281200000100",
    })
    .await?;

    let owner = create!(User::factory() {
        workshop: &workshop,
        name: "Budi Pemilik",
        email: "budi@contoh.test",
        role: UserRole::Owner,
        password: "rahasia123",
    })
    .await?;

    let login = app
        .post("/login")
        .form([("email", "BUDI@CONTOH.TEST"), ("password", "rahasia123")])
        .await;

    login.assert_redirect_to("/").assert_authenticated_as(&owner);

    app.get("/")
        .with_cookies_from(&login)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Reminders/Index")
        .equals("auth.user.role", "owner")
        .equals("auth.user.workshopName", "Bengkel Maju Contoh");

    let logout = app.post("/logout").with_cookies_from(&login).await;
    logout.assert_redirect_to("/login").assert_guest();

    Ok(())
}

#[laravel::test]
async fn login_rejects_wrong_password(app: Application) -> laravel::Result<()> {
    let user = create!(User::factory() {
        email: "salah@contoh.test",
        password: "password-benar",
    })
    .await?;

    app.post("/login")
        .from("/login")
        .form([("email", user.email.as_str()), ("password", "password-salah")])
        .await
        .assert_redirect_back_with_errors(&["email"])
        .assert_guest();

    Ok(())
}

#[laravel::test]
async fn public_registration_routes_do_not_exist(app: Application) {
    app.get("/register").await.assert_not_found();
    app.post("/register").await.assert_not_found();
    app.get("/sign-up").await.assert_not_found();
    app.post("/sign-up").await.assert_not_found();
}

#[laravel::test]
async fn workshop_create_command_creates_workshop_and_owner(app: Application) -> laravel::Result<()> {
    app.command_args([
        "workshop:create",
        "--name",
        "Bengkel Karya Contoh",
        "--phone",
        "0812-0000-0200",
        "--owner-name",
        "Hendra Contoh",
        "--email",
        "Hendra@Contoh.Test",
        "--password",
        "sandi1234",
    ])
    .await
    .assert_successful()
    .assert_error_output_contains("berhasil dibuat");

    app.assert_database_has(
        "workshops",
        json!({
            "name": "Bengkel Karya Contoh",
            "phone": "6281200000200",
        }),
    )
    .await;

    app.assert_database_has(
        "users",
        json!({
            "name": "Hendra Contoh",
            "email": "hendra@contoh.test",
            "role": "owner",
        }),
    )
    .await;

    // Duplicate email is rejected cleanly...
    app.command_args([
        "workshop:create",
        "--name",
        "Bengkel Lain",
        "--phone",
        "081200000201",
        "--owner-name",
        "Lain",
        "--email",
        "hendra@contoh.test",
        "--password",
        "sandi1234",
    ])
    .await
    .assert_exit_code(1)
    .assert_error_output_contains("sudah terdaftar");

    Ok(())
}

#[laravel::test]
async fn policies_isolate_workshop_data_with_404_and_enforce_roles(_app: Application) -> laravel::Result<()> {
    let workshop_a = Workshop::factory().create().await?;
    let workshop_b = Workshop::factory().create().await?;

    let owner_a = User::factory()
        .owner()
        .for_(User::workshop, &workshop_a)
        .create()
        .await?;
    let staff_a = User::factory()
        .staff()
        .for_(User::workshop, &workshop_a)
        .create()
        .await?;
    let owner_b = User::factory()
        .owner()
        .for_(User::workshop, &workshop_b)
        .create()
        .await?;

    let customer_a = Customer::factory()
        .for_(Customer::workshop, &workshop_a)
        .create()
        .await?;
    let motorcycle_a = Motorcycle::factory()
        .for_(Motorcycle::workshop, &workshop_a)
        .for_(Motorcycle::customer, &customer_a)
        .create()
        .await?;
    let service_a = Service::factory()
        .for_(Service::workshop, &workshop_a)
        .for_(Service::motorcycle, &motorcycle_a)
        .for_(Service::user, &owner_a)
        .create()
        .await?;

    // Same workshop can view...
    assert!(staff_a.can(CustomerPolicy::view, &customer_a).await?);
    assert!(staff_a.can(MotorcyclePolicy::view, &motorcycle_a).await?);
    assert!(staff_a.can(ServicePolicy::view, &service_a).await?);

    // Other workshop receives 404 (not found) denial...
    let customer_denial = owner_b.authorize(CustomerPolicy::view, &customer_a).await;
    assert_eq!(customer_denial.unwrap_err().status(), StatusCode::NOT_FOUND);

    let moto_denial = owner_b.authorize(MotorcyclePolicy::view, &motorcycle_a).await;
    assert_eq!(moto_denial.unwrap_err().status(), StatusCode::NOT_FOUND);

    let service_denial = owner_b.authorize(ServicePolicy::view, &service_a).await;
    assert_eq!(service_denial.unwrap_err().status(), StatusCode::NOT_FOUND);

    // Role enforcement: only owner can manage staff...
    assert!(owner_a.can(UserPolicy::manage_staff, ()).await?);
    assert!(!staff_a.can(UserPolicy::manage_staff, ()).await?);

    Ok(())
}
