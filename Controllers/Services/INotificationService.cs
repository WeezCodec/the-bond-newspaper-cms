using NewspaperApi.DTOs;

namespace NewspaperApi.Services;

public interface INotificationService
{
    Task<List<NotificationDto>> GetForUserAsync(string userId);

    Task<bool> MarkAsReadAsync(int notificationId, string userId);
}