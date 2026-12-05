using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs.ReminderDtos;
using Etreo.Application.Errors;
using Etreo.Domain.Entities;
using Etreo.Domain.Errors;

namespace Etreo.Application.Services;

public class ReminderService
{
    private readonly IReminderRepository _repository;

    public ReminderService(IReminderRepository repository)
    {
        _repository = repository;
    }


    public async Task<ReminderResponseDto> CreateAsync(Guid userId, ReminderRequestDto request,
        CancellationToken cancellationToken = default)
    {
        Reminder reminder = new Reminder(
            userId,
            request.Title,
            request.Description,
            request.RemindAt,
            request.IconCode,
            request.ColorCode
        );

        await _repository.AddAsync(reminder, cancellationToken);
        await _repository.SaveChangesAsync(cancellationToken);

        return MapToReminderResponseDto(reminder);
    }

    public async Task<ReminderResponseDto> UpdateAsync(Guid id, Guid userId, ReminderRequestDto update,
        CancellationToken cancellationToken = default)
    {
        Reminder reminder =
            await GetForUserOrThrowAsync(id, userId, cancellationToken);

        reminder.UpdateReminder(update.Title, update.Description, update.RemindAt, update.IconCode, update.ColorCode);

        await _repository.SaveChangesAsync(cancellationToken);
        return MapToReminderResponseDto(reminder);
    }

    public async Task DeleteAsync(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        Reminder reminder = await GetForUserOrThrowAsync(id, userId, cancellationToken);
        _repository.Delete(reminder);
        await _repository.SaveChangesAsync(cancellationToken);
    }

    private async Task<Reminder> GetForUserOrThrowAsync(Guid id, Guid userId, CancellationToken cancellationToken)
    {
        Reminder? reminder = await _repository.GetByIdAsync(id, cancellationToken);
        if (reminder is null)
            throw new AppException(GeneralErrors.NotFoundFor<Reminder>());
        if (reminder.UserId != userId)
            throw new AppException(GeneralErrors.AccessDeniedFor<Reminder>());

        return reminder;
    }

    private static ReminderResponseDto MapToReminderResponseDto(Reminder reminder)
    {
        return new ReminderResponseDto(
            reminder.Id,
            reminder.UserId,
            reminder.Title,
            reminder.Description,
            reminder.RemindAt,
            reminder.IconCode,
            reminder.ColorCode);
    }
}