use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("customers", |table| {
            table.id();
            table.foreign_id("workshop_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("whatsapp").length(20);
            table.timestamps();

            table.index(["workshop_id", "name"]);
        })
        .await
}
