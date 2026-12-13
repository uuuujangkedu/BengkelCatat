use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::head::{self, Head};
use laravel::inertia::{self, Inertia, Page};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::{ValidRequest, invalid};

use crate::http::handlers::reminders;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct LoginInput {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::auth::page(login)]
pub async fn create() -> Page {
    head::merge(Head::new().title("Masuk"));

    inertia::render("Auth/Login", ())
}

pub async fn store(auth: Auth<User>, login: ValidRequest<LoginInput>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("login:{}|{}", login.email, login.request().ip());

    rate_limit::check(&key, limit).await??;

    let Some(user) = auth.validate(&login.email, &login.password).await? else {
        rate_limit::hit(&key, limit).await?;
        invalid!(email => "Email atau kata sandi tidak sesuai.");
    };

    rate_limit::clear(&key).await?;
    auth.login(&user).remember(login.remember).await?;

    Ok(Redirect::intended(reminders::index, ()))
}

pub async fn destroy(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(redirect!(create))
}
