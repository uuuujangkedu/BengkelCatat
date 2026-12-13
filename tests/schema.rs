use app::models::{Customer, Motorcycle, Service, User, UserRole, Workshop};
use app::seeders;
use laravel::db;
use laravel::model::create;
use laravel::testing::prelude::*;

#[laravel::test]
async fn factories_and_relationships_work(app: Application) -> laravel::Result<()> {
    let workshop = Workshop::factory().create().await?;
    let owner = User::factory().owner().for_(User::workshop, &workshop).create().await?;
    let customer = Customer::factory().for_(Customer::workshop, &workshop).create().await?;
    let motorcycle = Motorcycle::factory()
        .for_(Motorcycle::workshop, &workshop)
        .for_(Motorcycle::customer, &customer)
        .create()
        .await?;
    let service = Service::factory()
        .for_(Service::workshop, &workshop)
        .for_(Service::motorcycle, &motorcycle)
        .for_(Service::user, &owner)
        .create()
        .await?;

    assert_eq!(owner.role, UserRole::Owner);
    assert_eq!(service.workshop_id, workshop.id);
    app.assert_model_exists(&service).await;

    let loaded = Motorcycle::query()
        .with((Motorcycle::customer, Motorcycle::services))
        .find_or_fail(motorcycle.id)
        .await?;
    assert_eq!(loaded.customer.id, customer.id);
    assert_eq!(loaded.services.len(), 1);

    Ok(())
}

#[laravel::test]
async fn motorcycle_plate_is_unique_per_workshop_only(_app: Application) -> laravel::Result<()> {
    let workshop_a = Workshop::factory().create().await?;
    let workshop_b = Workshop::factory().create().await?;
    let customer_a = Customer::factory()
        .for_(Customer::workshop, &workshop_a)
        .create()
        .await?;
    let customer_b = Customer::factory()
        .for_(Customer::workshop, &workshop_b)
        .create()
        .await?;

    create!(Motorcycle {
        workshop: &workshop_a,
        customer: &customer_a,
        plate: "B9999XYZ",
        brand_model: "Honda Vario 125",
    })
    .await?;

    // Same plate in a different workshop is allowed...
    create!(Motorcycle {
        workshop: &workshop_b,
        customer: &customer_b,
        plate: "B9999XYZ",
        brand_model: "Honda Vario 125",
    })
    .await?;

    // Duplicate plate in the same workshop fails the unique constraint...
    let duplicate = create!(Motorcycle {
        workshop: &workshop_a,
        customer: &customer_a,
        plate: "B9999XYZ",
        brand_model: "Yamaha Aerox",
    })
    .await;

    assert!(duplicate.is_err());
    assert!(db::is_unique_violation(&duplicate.unwrap_err()));

    Ok(())
}

#[laravel::test]
async fn default_seeder_populates_fake_sample_data(app: Application) -> laravel::Result<()> {
    app.seed(seeders::database).await;

    app.assert_database_count("workshops", 1).await;
    app.assert_database_count("users", 2).await;
    app.assert_database_count("customers", 2).await;
    app.assert_database_count("motorcycles", 2).await;
    app.assert_database_count("services", 2).await;

    Ok(())
}
