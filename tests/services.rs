use app::models::{Customer, Motorcycle, Service, User, Workshop};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::civil::Date;

#[laravel::test]
async fn guests_cannot_access_service_routes(app: Application) -> laravel::Result<()> {
    let motorcycle = Motorcycle::factory().create().await?;

    app.get(format!("/motor/{}/servis/tambah", motorcycle.id))
        .await
        .assert_redirect_to("/login");
    app.post(format!("/motor/{}/servis", motorcycle.id))
        .await
        .assert_redirect_to("/login");

    Ok(())
}

#[laravel::test]
async fn recording_service_defaults_reminder_to_plus_60_days(app: Application) -> laravel::Result<()> {
    let workshop = Workshop::factory().create().await?;
    let user = User::factory().staff().for_(User::workshop, &workshop).create().await?;
    let customer = Customer::factory().for_(Customer::workshop, &workshop).create().await?;
    let motorcycle = Motorcycle::factory()
        .for_(Motorcycle::workshop, &workshop)
        .for_(Motorcycle::customer, &customer)
        .create()
        .await?;

    app.get(format!("/motor/{}/servis/tambah", motorcycle.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Services/Create")
        .equals("motorcycle.id", motorcycle.id)
        .has("defaultServiceDate")
        .has("defaultRemindOn");

    app.post(format!("/motor/{}/servis", motorcycle.id))
        .acting_as(&user)
        .form([
            ("service_date", "2026-12-01"),
            ("odometer", "15000"),
            ("description", "Ganti oli mesin"),
            ("cost", "75000"),
        ])
        .await
        .assert_redirect_to(format!("/motor/{}", motorcycle.id));

    let saved = Service::query()
        .filter(Service::motorcycle_id.eq(motorcycle.id))
        .first()
        .await?
        .expect("service should exist");

    assert_eq!(saved.service_date, "2026-12-01".parse::<Date>()?);
    assert_eq!(saved.remind_on, Some("2027-01-30".parse::<Date>()?));
    assert_eq!(saved.odometer, 15_000);
    assert_eq!(saved.cost, 75_000);
    assert_eq!(saved.user_id, user.id);

    Ok(())
}

#[laravel::test]
async fn reminder_date_can_be_left_empty(app: Application) -> laravel::Result<()> {
    let workshop = Workshop::factory().create().await?;
    let user = User::factory().staff().for_(User::workshop, &workshop).create().await?;
    let customer = Customer::factory().for_(Customer::workshop, &workshop).create().await?;
    let motorcycle = Motorcycle::factory()
        .for_(Motorcycle::workshop, &workshop)
        .for_(Motorcycle::customer, &customer)
        .create()
        .await?;

    app.post(format!("/motor/{}/servis", motorcycle.id))
        .acting_as(&user)
        .form([
            ("service_date", "2026-12-10"),
            ("odometer", "20000"),
            ("description", "Tambal ban belakang"),
            ("cost", "25000"),
            ("remind_on", ""),
        ])
        .await
        .assert_redirect_to(format!("/motor/{}", motorcycle.id));

    let saved = Service::query()
        .filter(Service::motorcycle_id.eq(motorcycle.id))
        .first()
        .await?
        .expect("service should exist");

    assert_eq!(saved.remind_on, None);

    Ok(())
}

#[laravel::test]
async fn new_service_closes_previous_open_reminders_for_same_motorcycle_only(app: Application) -> laravel::Result<()> {
    let workshop = Workshop::factory().create().await?;
    let user = User::factory().staff().for_(User::workshop, &workshop).create().await?;
    let customer = Customer::factory().for_(Customer::workshop, &workshop).create().await?;
    let moto_one = Motorcycle::factory()
        .for_(Motorcycle::workshop, &workshop)
        .for_(Motorcycle::customer, &customer)
        .create()
        .await?;
    let moto_two = Motorcycle::factory()
        .for_(Motorcycle::workshop, &workshop)
        .for_(Motorcycle::customer, &customer)
        .create()
        .await?;

    let old_service_one = create!(Service {
        workshop: &workshop,
        motorcycle: &moto_one,
        user: &user,
        service_date: "2026-10-01".parse::<Date>()?,
        odometer: 10_000,
        description: "Servis lama",
        cost: 60_000,
        remind_on: Some("2026-11-30".parse::<Date>()?),
    })
    .await?;

    let other_moto_service = create!(Service {
        workshop: &workshop,
        motorcycle: &moto_two,
        user: &user,
        service_date: "2026-10-01".parse::<Date>()?,
        odometer: 8_000,
        description: "Servis motor lain",
        cost: 55_000,
        remind_on: Some("2026-11-30".parse::<Date>()?),
    })
    .await?;

    app.post(format!("/motor/{}/servis", moto_one.id))
        .acting_as(&user)
        .form([
            ("service_date", "2026-12-14"),
            ("odometer", "12500"),
            ("description", "Servis baru + ganti oli"),
            ("cost", "90000"),
            ("remind_on", "2027-02-12"),
        ])
        .await
        .assert_redirect_to(format!("/motor/{}", moto_one.id));

    let old_reloaded = Service::find_or_fail(old_service_one.id).await?;
    assert!(
        old_reloaded.reminder_closed_at.is_some(),
        "old open reminder on same motorcycle must be closed"
    );

    let other_reloaded = Service::find_or_fail(other_moto_service.id).await?;
    assert!(
        other_reloaded.reminder_closed_at.is_none(),
        "reminder on other motorcycle must stay open"
    );

    let history = Service::query()
        .filter(Service::motorcycle_id.eq(moto_one.id))
        .order_by(Service::service_date.desc())
        .order_by(Service::id.desc())
        .get()
        .await?;
    assert_eq!(history.len(), 2);
    assert!(history[0].reminder_closed_at.is_none());
    assert_eq!(history[0].description, "Servis baru + ganti oli");

    // Verify detail page renders history newest first...
    app.get(format!("/motor/{}", moto_one.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Motorcycles/Show")
        .has_count("services", 2)
        .equals("services.0.description", "Servis baru + ganti oli")
        .equals("services.1.description", "Servis lama");

    Ok(())
}

#[laravel::test]
async fn other_workshop_cannot_record_service_on_foreign_motorcycle(app: Application) -> laravel::Result<()> {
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
    let moto_a = Motorcycle::factory()
        .for_(Motorcycle::workshop, &workshop_a)
        .for_(Motorcycle::customer, &customer_a)
        .create()
        .await?;

    app.get(format!("/motor/{}/servis/tambah", moto_a.id))
        .acting_as(&user_b)
        .await
        .assert_not_found();

    app.post(format!("/motor/{}/servis", moto_a.id))
        .acting_as(&user_b)
        .form([
            ("service_date", "2026-12-14"),
            ("odometer", "10000"),
            ("description", "Coba akses"),
            ("cost", "50000"),
        ])
        .await
        .assert_not_found();

    Ok(())
}
