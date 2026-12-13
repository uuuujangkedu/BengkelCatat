use laravel::foundation::ApplicationBuilder;
use laravel::head::{Head, Robots};
use laravel::{Application, inertia, model};

use crate::http::middleware::{HandleInertiaRequests, example_middleware};
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_head(|head, _| {
            head.defaults(Head::new().description(
                "Catatan servis bengkel motor untuk mencatat servis cepat dari HP dan pengingat servis via WhatsApp.",
            ));
            head.errors(Head::new().robots([Robots::NoIndex, Robots::Follow]));
            head.error(403, Head::new().title("Akses Ditolak"));
            head.error(404, Head::new().title("Halaman Tidak Ditemukan"));
            head.error(500, Head::new().title("Terjadi Kesalahan"));
        })
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(example_middleware);
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
