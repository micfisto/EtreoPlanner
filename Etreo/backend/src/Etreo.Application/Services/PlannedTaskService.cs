using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs.PlannedTaskDtos;
using Etreo.Application.Errors;
using Etreo.Domain.Entities;
using Etreo.Domain.Errors;

namespace Etreo.Application.Services;

public class PlannedTaskService
{
    private readonly IPlannedTaskRepository _plannedTaskRepository;

    public PlannedTaskService(IPlannedTaskRepository plannedTaskRepository)
    {
        _plannedTaskRepository = plannedTaskRepository;
    }

    public async Task<PlannedTaskResponseDto> CreateAsync(Guid currentUserId, PlannedTaskRequestDto request,
        CancellationToken cancellationToken = default)
    {
        PlannedTask task = new PlannedTask(
            currentUserId,
            request.Title,
            request.Description,
            request.Deadline,
            request.StartAt,
            request.EstimatedDuration,
            request.Priority,
            request.IconCode,
            request.ColorCode
        );

        await _plannedTaskRepository.AddAsync(task, cancellationToken);
        await _plannedTaskRepository.SaveChangesAsync(cancellationToken);

        return MapToResponseDto(task);
    }

    public async Task<PlannedTaskResponseDto> UpdateAsync(Guid id, Guid userId, UpdatePlannedTaskDto updatePlanned,
        CancellationToken cancellationToken = default)
    {
        PlannedTask task = await GetForUserOrThrowAsync(id, userId, cancellationToken);

        task.UpdateTask(updatePlanned.Title, updatePlanned.Description, updatePlanned.Deadline, updatePlanned.StartAt,
            updatePlanned.EstimatedDuration,
            updatePlanned.Priority, updatePlanned.IconCode, updatePlanned.ColorCode);

        await _plannedTaskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task<PlannedTaskResponseDto> CompleteAsync(Guid id, Guid userId, CompletionDetailsDto details,
        CancellationToken cancellationToken = default)
    {
        PlannedTask task =
            await GetForUserOrThrowAsync(id, userId, cancellationToken);

        task.Complete(details.ActualDuration, details.Mood);

        await _plannedTaskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task<PlannedTaskResponseDto> UpdateCompletionDetailsAsync(Guid id, Guid userId,
        CompletionDetailsDto details,
        CancellationToken cancellationToken = default)
    {
        PlannedTask task =
            await GetForUserOrThrowAsync(id, userId, cancellationToken);

        task.UpdateCompletionDetails(details.ActualDuration, details.Mood);

        await _plannedTaskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task<PlannedTaskResponseDto> ReopenAsync(Guid id, Guid userId,
        CancellationToken cancellationToken = default)
    {
        PlannedTask task = await GetForUserOrThrowAsync(id, userId, cancellationToken);
        task.Reopen();
        await _plannedTaskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task<PlannedTaskResponseDto> CancelAsync(Guid id, Guid userId,
        CancellationToken cancellationToken = default)
    {
        PlannedTask task = await GetForUserOrThrowAsync(id, userId, cancellationToken);
        task.Cancel();
        await _plannedTaskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task DeleteAsync(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        PlannedTask task = await GetForUserOrThrowAsync(id, userId, cancellationToken);
        _plannedTaskRepository.Delete(task);
        await _plannedTaskRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task<PlannedTask> GetForUserOrThrowAsync(Guid id, Guid userId, CancellationToken cancellationToken)
    {
        PlannedTask? task = await _plannedTaskRepository.GetByIdAsync(id, cancellationToken);
        if (task is null)
            throw new AppException(GeneralErrors.NotFoundFor<PlannedTask>());
        if (task.UserId != userId)
            throw new AppException(GeneralErrors.AccessDeniedFor<PlannedTask>());

        return task;
    }

    private static PlannedTaskResponseDto MapToResponseDto(PlannedTask task)
    {
        return new PlannedTaskResponseDto(
            task.Id,
            task.UserId,
            task.Title,
            task.Description,
            task.Deadline,
            task.StartAt,
            task.EstimatedDuration,
            task.Status,
            task.Priority,
            task.ActualDuration,
            task.Mood,
            task.IconCode,
            task.ColorCode
        );
    }
}