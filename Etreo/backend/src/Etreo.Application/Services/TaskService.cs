using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs;
using Etreo.Application.DTOs.TaskDtos;
using Etreo.Application.Errors;
using Etreo.Domain.Entities;
using Etreo.Domain.Errors;

namespace Etreo.Application.Services;

public class TaskService
{
    private readonly ITaskRepository _taskRepository;

    public TaskService(ITaskRepository taskRepository)
    {
        _taskRepository = taskRepository;
    }

    public async Task<TaskResponseDto> CreateTask(TaskRequestDto request, CancellationToken cancellationToken = default)
    {
        PlannedTask task = new PlannedTask(
            request.UserId,
            request.Title,
            request.Description,
            request.Deadline,
            request.EstimatedDuration,
            request.Priority,
            request.IconId,
            request.ColorId
        );

        await _taskRepository.AddAsync(task, cancellationToken);
        await _taskRepository.SaveChangesAsync(cancellationToken);

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> UpdateTask(UpdateTaskDto update,
        CancellationToken cancellationToken = default)
    {
        PlannedTask task = await GetTaskForUserOrThrowAsync(update.Id, update.UserId, cancellationToken);
        
        task.UpdateTask(update.Title, update.Description, update.Deadline,
            update.EstimatedDuration,
            update.Priority, update.IconId, update.ColorId);
       
        await _taskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> CompleteTask(CompletionDetailsDto details,
        CancellationToken cancellationToken = default)
    {
        PlannedTask task =
            await GetTaskForUserOrThrowAsync(details.Id, details.UserId, cancellationToken);
        
        task.Complete(details.ActualDuration, details.Mood);
        
        await _taskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> UpdateCompletionDetails(CompletionDetailsDto details,
        CancellationToken cancellationToken = default)
    {
        PlannedTask task =
            await GetTaskForUserOrThrowAsync(details.Id, details.UserId, cancellationToken);
       
        task.UpdateCompletionDetails(details.ActualDuration, details.Mood);
        
        await _taskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> ReopenTask(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        PlannedTask task = await GetTaskForUserOrThrowAsync(id, userId, cancellationToken);
        task.Reopen();
        await _taskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> CancelTask(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        PlannedTask task = await GetTaskForUserOrThrowAsync(id, userId, cancellationToken);
        task.Cancel();
        await _taskRepository.SaveChangesAsync(cancellationToken);
        return MapToResponseDto(task);
    }

    public async Task DeleteTask(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        PlannedTask task = await GetTaskForUserOrThrowAsync(id, userId, cancellationToken);
        await _taskRepository.DeleteAsync(task, cancellationToken);
        await _taskRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task<PlannedTask> GetTaskForUserOrThrowAsync(Guid id, Guid userId, CancellationToken cancellationToken)
    {
        PlannedTask? task = await _taskRepository.GetByIdAsync(id, cancellationToken);
        if (task is null)
            throw new AppException(GeneralErrors.NotFoundFor<PlannedTask>());
        if (task.UserId != userId)
            throw new AppException(GeneralErrors.AccessDeniedFor<PlannedTask>());

        return task;
    }

    private static TaskResponseDto MapToResponseDto(PlannedTask task)
    {
        return new TaskResponseDto(
            task.Id,
            task.UserId,
            task.Title,
            task.Description,
            task.Deadline,
            task.EstimatedDuration,
            task.Status,
            task.Priority,
            task.ActualDuration,
            task.Mood,
            task.IconId,
            task.ColorId
        );
    }
}