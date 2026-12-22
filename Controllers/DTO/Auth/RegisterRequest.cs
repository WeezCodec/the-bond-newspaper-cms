using System.ComponentModel.DataAnnotations;

namespace NewspaperApi.DTOs.Auth;

public class RegisterRequest{
    [Required]
    [EmailAddress]
    public string Email{get; set;} = string.Empty;

    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string FullName {get; set;} = string.Empty;

    [Required]
    [MinLength(8)]
    public string Password {get; set;} = string.Empty;

    [Required]
    [Compare(nameof(Password), ErrorMessage = "Password do not match.")]
    public string ConfirmPassword {get; set;} = string.Empty;
}