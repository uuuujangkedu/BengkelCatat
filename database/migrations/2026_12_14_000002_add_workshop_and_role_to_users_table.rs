use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.foreign_id("workshop_id").constrained().cascade_on_delete();
            table.string("role").length(16).default("staff");

            table.index(["workshop_id", "role"]);
        })
        .await
}
