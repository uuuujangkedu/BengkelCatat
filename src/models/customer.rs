use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Motorcycle, User, Workshop};

#[model]
pub struct Customer {
    pub id: u64,
    pub workshop_id: u64,
    pub name: String,
    pub whatsapp: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub workshop: BelongsTo<Workshop>,
    #[has_many]
    pub motorcycles: HasMany<Motorcycle>,
}

pub struct CustomerPolicy;

#[policy]
impl CustomerPolicy {
    pub fn view(user: &User, customer: &Customer) -> Access {
        if user.workshop_id == customer.workshop_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }

    pub fn update(user: &User, customer: &Customer) -> Access {
        if user.workshop_id == customer.workshop_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(Customer)]
pub struct CustomerFactory;

impl CustomerFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Customer> {
        let suffix = fake.number(10000000..=99999999);

        create!(Customer {
            workshop: Workshop::factory(),
            name: fake.name(),
            whatsapp: format!("62813{suffix}"),
        })
    }
}
