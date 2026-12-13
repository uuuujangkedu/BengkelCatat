use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn home_page_renders_indonesian_mobile_layout(app: Application) -> laravel::Result<()> {
    let user = User::factory().owner().create().await?;
    let response = app.get("/").acting_as(&user).await;

    response
        .assert_ok()
        .assert_see_html(r#"<html lang="id">"#)
        .assert_see_html("viewport-fit=cover");

    response.assert_head().title("Pengingat Servis · BengkelCatat");

    response
        .assert_inertia()
        .component("Reminders/Index")
        .equals("name", "BengkelCatat")
        .equals("auth.user.email", user.email.as_str())
        .missing("auth.user.password");

    Ok(())
}

#[laravel::test]
async fn login_page_renders_indonesian_guest_layout(app: Application) {
    let response = app.get("/login").await;

    response
        .assert_ok()
        .assert_see_html(r#"<html lang="id">"#)
        .assert_see_html("viewport-fit=cover");

    response.assert_head().title("Masuk · BengkelCatat");

    response.assert_inertia().component("Auth/Login");
}

#[laravel::test]
async fn missing_page_renders_indonesian_error_page(app: Application) {
    let response = app.get("/halaman-tidak-ada").await;

    response.assert_not_found();

    response.assert_head().title("Halaman Tidak Ditemukan · BengkelCatat");

    response.assert_inertia().component("Error").equals("error.status", 404);
}
