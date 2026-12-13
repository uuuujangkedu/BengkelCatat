use laravel::auth::{Access, Authenticatable, RememberToken, policy};
use laravel::hash::PasswordHash;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::Enum;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::Workshop;

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum UserRole {
    Owner,
    Staff,
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub workshop_id: u64,
    pub name: String,
    pub email: String,
    #[default]
    pub role: UserRole,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub workshop: BelongsTo<Workshop>,
}

impl User {
    pub fn is_owner(&self) -> bool {
        self.role == UserRole::Owner
    }
}

pub struct UserPolicy;

#[policy]
impl UserPolicy {
    pub fn manage_staff(user: &User) -> bool {
        user.is_owner()
    }

    pub fn delete_staff(user: &User, target: &User) -> Access {
        if user.workshop_id != target.workshop_id {
            return Access::deny_as_not_found();
        }

        if user.is_owner() && user.id != target.id && target.role == UserRole::Staff {
            Access::allow()
        } else {
            Access::deny("Anda tidak memiliki izin untuk menghapus akun ini.")
        }
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            workshop: Workshop::factory(),
            name: fake.name(),
            email: fake.unique().email(),
            role: UserRole::Staff,
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn owner(self) -> Self {
        self.state(|user, _| user.role(UserRole::Owner))
    }

    pub fn staff(self) -> Self {
        self.state(|user, _| user.role(UserRole::Staff))
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
