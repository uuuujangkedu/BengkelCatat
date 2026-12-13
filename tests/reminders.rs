use app::models::{Customer, Motorcycle, Service, User, Workshop};
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::time::Timestamp;
use laravel::time::civil::Date;

#[laravel::test]
async fn due_list_includes_yesterday_and_today_but_excludes_tomorrow(app: Application) -> laravel::Result<()> {
    // 2026-12-14 03:00 UTC == 2026-12-14 10:00 Asia/Jakarta (WIB)...
    app.travel_to("2026-12-14T03:00:00Z".parse::<Timestamp>()?);

    let workshop = create!(Workshop {
        name: "Bengkel Jaya & Co",
        phone: "6281200000300",
    })
    .await?;
    let other_workshop = Workshop::factory().create().await?;

    let user = User::factory().staff().for_(User::workshop, &workshop).create().await?;

    let customer = create!(Customer {
        workshop: &workshop,
        name: "Siti & Budi",
        whatsapp: "6281200000311",
    })
    .await?;

    let moto_yesterday = create!(Motorcycle {
        workshop: &workshop,
        customer: &customer,
        plate: "B1001KEM",
        brand_model: "Honda Beat",
    })
    .await?;
    let moto_today = create!(Motorcycle {
        workshop: &workshop,
        customer: &customer,
        plate: "B1002HAR",
        brand_model: "Yamaha NMAX",
    })
    .await?;
    let moto_tomorrow = create!(Motorcycle {
        workshop: &workshop,
        customer: &customer,
        plate: "B1003BES",
        brand_model: "Honda Vario",
    })
    .await?;

    let yesterday_service = create!(Service {
        workshop: &workshop,
        motorcycle: &moto_yesterday,
        user: &user,
        service_date: "2026-10-14".parse::<Date>()?,
        odometer: 10_000,
        description: "Ganti oli",
        cost: 70_000,
        remind_on: Some("2026-12-13".parse::<Date>()?),
    })
    .await?;

    let today_service = create!(Service {
        workshop: &workshop,
        motorcycle: &moto_today,
        user: &user,
        service_date: "2026-10-15".parse::<Date>()?,
        odometer: 12_000,
        description: "Servis berkala",
        cost: 120_000,
        remind_on: Some("2026-12-14".parse::<Date>()?),
    })
    .await?;

    create!(Service {
        workshop: &workshop,
        motorcycle: &moto_tomorrow,
        user: &user,
        service_date: "2026-10-16".parse::<Date>()?,
        odometer: 14_000,
        description: "Ganti busi",
        cost: 50_000,
        remind_on: Some("2026-12-15".parse::<Date>()?),
    })
    .await?;

    // Reminder in another workshop due today must not appear...
    let other_user = User::factory()
        .staff()
        .for_(User::workshop, &other_workshop)
        .create()
        .await?;
    let other_customer = Customer::factory()
        .for_(Customer::workshop, &other_workshop)
        .create()
        .await?;
    let other_moto = Motorcycle::factory()
        .for_(Motorcycle::workshop, &other_workshop)
        .for_(Motorcycle::customer, &other_customer)
        .create()
        .await?;
    create!(Service {
        workshop: &other_workshop,
        motorcycle: &other_moto,
        user: &other_user,
        service_date: "2026-10-15".parse::<Date>()?,
        odometer: 9_000,
        description: "Servis bengkel lain",
        cost: 80_000,
        remind_on: Some("2026-12-14".parse::<Date>()?),
    })
    .await?;

    app.get("/")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Reminders/Index")
        .equals("today", "2026-12-14")
        .equals("overdueCount", 1)
        .equals("dueTodayCount", 1)
        .has_count("reminders", 2)
        .equals("reminders.0.serviceId", yesterday_service.id)
        .equals("reminders.0.isOverdue", true)
        .equals("reminders.0.daysOverdue", 1)
        .satisfies("reminders.0.whatsappUrl", |url: String| {
            url.starts_with("https://wa.me/6281200000311?text=")
                && url.contains("Siti%20%26%20Budi")
                && url.contains("B1001KEM")
                && url.contains("Honda%20Beat")
                && url.contains("Bengkel%20Jaya%20%26%20Co")
        })
        .equals("reminders.1.serviceId", today_service.id)
        .equals("reminders.1.isOverdue", false)
        .equals("reminders.1.daysOverdue", 0);

    Ok(())
}

#[laravel::test]
async fn marking_reminder_as_sent_removes_it_from_due_list_and_isolates_workshops(
    app: Application,
) -> laravel::Result<()> {
    app.travel_to("2026-12-14T03:00:00Z".parse::<Timestamp>()?);

    let workshop_a = Workshop::factory().create().await?;
    let workshop_b = Workshop::factory().create().await?;
    let user_a = User::factory()
        .staff()
        .for_(User::workshop, &workshop_a)
        .create()
        .await?;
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

    let service_a = create!(Service {
        workshop: &workshop_a,
        motorcycle: &moto_a,
        user: &user_a,
        service_date: "2026-10-15".parse::<Date>()?,
        odometer: 11_000,
        description: "Ganti oli",
        cost: 75_000,
        remind_on: Some("2026-12-14".parse::<Date>()?),
    })
    .await?;

    // Another workshop gets 404 and cannot mark it sent...
    app.post(format!("/pengingat/{}/terkirim", service_a.id))
        .acting_as(&user_b)
        .await
        .assert_not_found();

    let untouched = Service::find_or_fail(service_a.id).await?;
    assert!(untouched.reminded_at.is_none());

    // Own workshop marks it sent...
    app.post(format!("/pengingat/{}/terkirim", service_a.id))
        .acting_as(&user_a)
        .await
        .assert_redirect_to("/");

    let updated = Service::find_or_fail(service_a.id).await?;
    assert!(updated.reminded_at.is_some());

    // No longer appears in due reminders...
    app.get("/")
        .acting_as(&user_a)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Reminders/Index")
        .has_count("reminders", 0)
        .equals("dueTodayCount", 0)
        .equals("overdueCount", 0);

    Ok(())
}
