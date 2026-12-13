use laravel::auth::{Access, policy};
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::{Dates, Timestamp, ToSpan, civil::Date};

use crate::models::{Motorcycle, User, Workshop};

#[model]
pub struct Service {
    pub id: u64,
    pub workshop_id: u64,
    pub motorcycle_id: u64,
    pub user_id: u64,
    pub service_date: Date,
    pub odometer: u32,
    pub description: String,
    pub cost: u64,
    pub remind_on: Option<Date>,
    pub reminded_at: Option<Timestamp>,
    pub reminder_closed_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub workshop: BelongsTo<Workshop>,
    #[belongs_to]
    pub motorcycle: BelongsTo<Motorcycle>,
    #[belongs_to]
    pub user: BelongsTo<User>,
}

pub struct ServicePolicy;

#[policy]
impl ServicePolicy {
    pub fn view(user: &User, service: &Service) -> Access {
        if user.workshop_id == service.workshop_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }

    pub fn update(user: &User, service: &Service) -> Access {
        if user.workshop_id == service.workshop_id {
            Access::allow()
        } else {
            Access::deny_as_not_found()
        }
    }
}

#[factory(Service)]
pub struct ServiceFactory;

impl ServiceFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Service> {
        let today = laravel::now()
            .in_tz("Asia/Jakarta")
            .map(|zoned| zoned.date())
            .unwrap_or_else(|_| laravel::time::today());
        let remind_on = today.plus(60.days());
        let description = fake.pick(&[
            "Ganti oli mesin",
            "Servis ringan + ganti oli",
            "Ganti kampas rem depan",
            "Ganti busi dan filter udara",
        ]);
        let odometer = u32::try_from(fake.number(5_000..=65_000)).unwrap_or(15_000);
        let cost = u64::try_from(fake.number(4..=25)).unwrap_or(8) * 10_000;

        create!(Service {
            workshop: Workshop::factory(),
            motorcycle: Motorcycle::factory(),
            user: User::factory(),
            service_date: today,
            odometer,
            description: (*description).to_owned(),
            cost,
            remind_on: Some(remind_on),
        })
    }

    pub fn without_reminder(self) -> Self {
        self.state(|service, _| service.remind_on(None::<Date>))
    }

    pub fn due_on(self, date: Date) -> Self {
        self.state(move |service, _| service.remind_on(Some(date)))
    }
}
