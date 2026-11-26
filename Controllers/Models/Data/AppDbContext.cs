using Microsoft.EntityFrameworkCore;
using NewspaperApi.Models;

namespace NewspaperApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {

    }

    public DbSet<Article> Articles { get; set; }
}