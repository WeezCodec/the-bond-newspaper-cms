using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace NewspaperApi.Migrations
{
    /// <inheritdoc />
    public partial class ExpandNotificationStructure : Migration
    {
        /// <inheritdoc />

        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_ArticleFeedbacks_FeedbackId",
                table: "Notifications");

            migrationBuilder.AddColumn<int>(
                name: "ArticleId",
                table: "Notifications",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Message",
                table: "Notifications",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Type",
                table: "Notifications",
                type: "text",
                nullable: true);

            // Preserve existing notification data.
            migrationBuilder.Sql(
                """
        UPDATE "Notifications" AS n
        SET
            "ArticleId" = f."ArticleId",
            "Message" = f."Message",
            "Type" = 'Feedback'
        FROM "ArticleFeedbacks" AS f
        WHERE n."FeedbackId" = f."Id";
        """);

            migrationBuilder.AlterColumn<int>(
                name: "FeedbackId",
                table: "Notifications",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AlterColumn<int>(
                name: "ArticleId",
                table: "Notifications",
                type: "integer",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Message",
                table: "Notifications",
                type: "text",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Type",
                table: "Notifications",
                type: "text",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "text",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Notifications_ArticleId",
                table: "Notifications",
                column: "ArticleId");

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_ArticleFeedbacks_FeedbackId",
                table: "Notifications",
                column: "FeedbackId",
                principalTable: "ArticleFeedbacks",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_Articles_ArticleId",
                table: "Notifications",
                column: "ArticleId",
                principalTable: "Articles",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }


        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_ArticleFeedbacks_FeedbackId",
                table: "Notifications");

            migrationBuilder.DropForeignKey(
                name: "FK_Notifications_Articles_ArticleId",
                table: "Notifications");

            migrationBuilder.DropIndex(
                name: "IX_Notifications_ArticleId",
                table: "Notifications");

            migrationBuilder.DropColumn(
                name: "ArticleId",
                table: "Notifications");

            migrationBuilder.DropColumn(
                name: "Message",
                table: "Notifications");

            migrationBuilder.DropColumn(
                name: "Type",
                table: "Notifications");

            migrationBuilder.AlterColumn<int>(
                name: "FeedbackId",
                table: "Notifications",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Notifications_ArticleFeedbacks_FeedbackId",
                table: "Notifications",
                column: "FeedbackId",
                principalTable: "ArticleFeedbacks",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
