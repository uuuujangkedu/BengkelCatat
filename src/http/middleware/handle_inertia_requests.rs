use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{User, UserRole, Workshop};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SharedUser {
    id: u64,
    name: String,
    email: String,
    role: UserRole,
    workshop_name: Option<String>,
}

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;
        let shared_user = match user {
            Some(user) => {
                let workshop = Workshop::find(user.workshop_id).await?;

                Some(SharedUser {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    workshop_name: workshop.map(|item| item.name),
                })
            }
            None => None,
        };

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            "auth.user" => shared_user,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        config.encrypt_history(true)
    }
}
