use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("services", |table| {
            table.id();
            table.foreign_id("workshop_id").constrained().cascade_on_delete();
            table.foreign_id("motorcycle_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").constrained().restrict_on_delete();
            table.date("service_date");
            table.integer("odometer").unsigned();
            table.text("description");
            table.big_integer("cost").unsigned();
            table.date("remind_on").nullable();
            table.timestamp("reminded_at").nullable();
            table.timestamp("reminder_closed_at").nullable();
            table.timestamps();

            table.index(["workshop_id", "motorcycle_id", "service_date"]);
            table
                .index([
                    "workshop_id",
                    "remind_on",
                    "reminded_at",
                    "reminder_closed_at",
                ])
                .name("services_due_reminders_index");
        })
        .await
}
