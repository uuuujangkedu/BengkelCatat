use laravel::db::seeder;
use laravel::model::create;
use laravel::time::{Dates, ToSpan};

use crate::models::{Customer, Motorcycle, Service, User, UserRole, Workshop};

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let today = laravel::now().in_tz("Asia/Jakarta")?.date();

    let workshop = create!(Workshop {
        name: "Bengkel Contoh Jaya",
        phone: "6281200000001",
    })
    .await?;

    let owner = create!(User::factory() {
        workshop: &workshop,
        name: "Budi Pemilik (Contoh)",
        email: "pemilik@contoh.test",
        role: UserRole::Owner,
        password: "password",
    })
    .await?;

    let staff = create!(User::factory() {
        workshop: &workshop,
        name: "Andi Mekanik (Contoh)",
        email: "mekanik@contoh.test",
        role: UserRole::Staff,
        password: "password",
    })
    .await?;

    let customer_one = create!(Customer {
        workshop: &workshop,
        name: "Siti Contoh",
        whatsapp: "6281200000011",
    })
    .await?;

    let customer_two = create!(Customer {
        workshop: &workshop,
        name: "Rudi Contoh",
        whatsapp: "6281200000012",
    })
    .await?;

    let beat = create!(Motorcycle {
        workshop: &workshop,
        customer: &customer_one,
        plate: "B1234CTH",
        brand_model: "Honda Beat",
    })
    .await?;

    let nmax = create!(Motorcycle {
        workshop: &workshop,
        customer: &customer_two,
        plate: "B5678CTH",
        brand_model: "Yamaha NMAX",
    })
    .await?;

    create!(Service {
        workshop: &workshop,
        motorcycle: &beat,
        user: &staff,
        service_date: today.minus(60.days()),
        odometer: 18_500,
        description: "Ganti oli mesin + cek rem",
        cost: 85_000,
        remind_on: Some(today),
    })
    .await?;

    create!(Service {
        workshop: &workshop,
        motorcycle: &nmax,
        user: &owner,
        service_date: today.minus(65.days()),
        odometer: 24_200,
        description: "Servis berkala CVT",
        cost: 165_000,
        remind_on: Some(today.minus(5.days())),
    })
    .await?;

    Ok(())
}
