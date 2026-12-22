using Microsoft.AspNetCore.Identity;

namespace NewspaperApi.Identity;

public class ApplicationUser : IdentityUser
{
    public string FullName {get; set;} = string.Empty;
}