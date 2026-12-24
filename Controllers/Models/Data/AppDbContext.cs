
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using NewspaperApi.Identity;
using NewspaperApi.Models;

namespace NewspaperApi.Data;

public class AppDbContext : IdentityDbContext<ApplicationUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Article> Articles { get; set; }
    public DbSet<ArticleFeedback> ArticleFeedbacks { get; set; }
    public DbSet<Notification> Notifications { get; set; }
    public DbSet<FeedbackMessage> FeedbackMessages { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Article>()
            .HasOne(article => article.User)
            .WithMany()
            .HasForeignKey(article => article.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<ArticleFeedback>()
            .HasOne(feedback => feedback.Article)
            .WithMany(article => article.Feedbacks)
            .HasForeignKey(feedback => feedback.ArticleId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<ArticleFeedback>()
            .HasOne(feedback => feedback.AdminUser)
            .WithMany()
            .HasForeignKey(feedback => feedback.AdminUserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Notification>()
            .HasOne(notification => notification.User)
            .WithMany()
            .HasForeignKey(notification => notification.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Notification>()
            .HasOne(notification => notification.Article)
            .WithMany()
            .HasForeignKey(notification => notification.ArticleId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Notification>()
            .HasOne(notification => notification.Feedback)
            .WithMany()
            .HasForeignKey(notification => notification.FeedbackId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Notification>()
            .Property(notification => notification.Type)
            .HasConversion<string>();

        modelBuilder.Entity<FeedbackMessage>()
            .HasOne(m => m.Feedback)
            .WithMany(f => f.Messages)
            .HasForeignKey(m => m.FeedbackId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<FeedbackMessage>()
            .HasOne(m => m.Sender)
            .WithMany()
            .HasForeignKey(m => m.SenderId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
