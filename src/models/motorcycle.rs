use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Customer, Service, User, Workshop};

#[model]
pub struct Motorcycle {
    pub id: u64,
    pub workshop_id: u64,
    pub customer_id: u64,
    pub plate: String,
    pub brand_model: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub workshop: BelongsTo<Workshop>,
    #[belongs_to]
    pub customer: BelongsTo<Customer>,
    #[has_many]
    pub services: HasMany<Service>,
}

pub struct MotorcyclePolicy;

#[policy]
impl MotorcyclePolicy {
    pub fn view(user: &User, motorcycle: &Motorcycle) -> Access {
        if user.workshop_id == motorcycle.workshop_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }

    pub fn update(user: &User, motorcycle: &Motorcycle) -> Access {
        if user.workshop_id == motorcycle.workshop_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(Motorcycle)]
pub struct MotorcycleFactory;

impl MotorcycleFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Motorcycle> {
        let prefix = fake.pick(&["B", "D", "F", "L", "N"]);
        let digits = fake.number(1000..=9999);
        let letters = fake.alphanumeric(3).to_uppercase();
        let brand_model = fake.pick(&[
            "Honda Beat",
            "Honda Vario 125",
            "Yamaha NMAX",
            "Yamaha Mio M3",
            "Suzuki Nex II",
        ]);

        create!(Motorcycle {
            workshop: Workshop::factory(),
            customer: Customer::factory(),
            plate: format!("{prefix}{digits}{letters}"),
            brand_model: (*brand_model).to_owned(),
        })
    }
}
