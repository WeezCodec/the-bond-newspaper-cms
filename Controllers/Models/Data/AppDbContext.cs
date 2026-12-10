using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using NewspaperApi.Identity;
using NewspaperApi.Models;
using Org.BouncyCastle.Crypto.Generators;
using MySqlX.XDevAPI;

namespace NewspaperApi.Data;

// ED25519 key fingerprint is: SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU
// SHA256:5NerP7Cil3BS1H2G0PCre/cZzT8ignkR1CSu7PAzV60 uthmanyas23@gmail.comcll

public class AppDbContext : IdentityDbContext<ApplicationUser>
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {

    }

    public DbSet<Article> Articles { get; set; }
    public DbSet<ArticleFeedback> ArticleFeedbacks { get; set; }
    public DbSet<Notification> Notifications { get; set; }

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
            .HasOne(notification => notification.Feedback)
            .WithMany()
            .HasForeignKey(notification => notification.FeedbackId)
            .OnDelete(DeleteBehavior.Cascade);
    }


};