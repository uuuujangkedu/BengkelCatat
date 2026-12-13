use laravel::auth::Authenticated;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page};

use crate::models::User;

#[laravel::auth::page(home)]
pub async fn index(_user: Authenticated<User>) -> Page {
    head::merge(Head::new().title("Pengingat Servis"));

    inertia::render("Reminders/Index", ())
}
