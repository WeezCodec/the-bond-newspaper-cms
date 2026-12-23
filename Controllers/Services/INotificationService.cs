
using NewspaperApi.DTOs;
using NewspaperApi.Models;

namespace NewspaperApi.Services;

public interface INotificationService
{
    Task<List<NotificationDto>> GetForUserAsync(string userId);

    Task<bool> MarkAsReadAsync(int notificationId, string userId);

    Task CreateAsync(Notification notification);
    
}
