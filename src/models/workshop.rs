use laravel::model::{Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Customer, Motorcycle, Service, User};

#[model]
pub struct Workshop {
    pub id: u64,
    pub name: String,
    pub phone: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub users: HasMany<User>,
    #[has_many]
    pub customers: HasMany<Customer>,
    #[has_many]
    pub motorcycles: HasMany<Motorcycle>,
    #[has_many]
    pub services: HasMany<Service>,
}

#[factory(Workshop)]
pub struct WorkshopFactory;

impl WorkshopFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Workshop> {
        let suffix = fake.number(10000000..=99999999);

        create!(Workshop {
            name: format!("Bengkel {}", fake.company()),
            phone: format!("62812{suffix}"),
        })
    }
}
