using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs;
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
        var task = new PlannedTask(
            request.UserId,
            request.Title,
            request?.Description,
            request?.Deadline,
            request?.EstimatedDuration,
            request?.Priority,
            request?.IconId,
            request?.ColorId
        );

        await _taskRepository.AddAsync(task, cancellationToken);
        await _taskRepository.SaveChangesAsync(cancellationToken);

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> UpdateTask(UpdateTaskDto updateTaskDto, CancellationToken cancellationToken = default)
    {
        PlannedTask? task = await _taskRepository.GetByIdAsync(updateTaskDto.Id, cancellationToken);
        if (task is null)
            throw new AppException(GeneralErrors.NotFoundFor<PlannedTask>());
        if (task.UserId != updateTaskDto.UserId)
            throw new AppException(GeneralErrors.AccessDeniedFor<PlannedTask>());
        
        task.UpdateTask(updateTaskDto.Title, updateTaskDto.Description, updateTaskDto.Deadline, updateTaskDto.EstimatedDuration,
            updateTaskDto.Priority, updateTaskDto.IconId, updateTaskDto.ColorId);

        await _taskRepository.SaveChangesAsync(cancellationToken);

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> CompleteTask(CompletionDetailsDto completionDetailsDto, CancellationToken cancellationToken = default)
    {
        PlannedTask? task = await _taskRepository.GetByIdAsync(completionDetailsDto.Id, cancellationToken);
        if (task is null)
            throw new AppException(GeneralErrors.NotFoundFor<PlannedTask>());
        if (task.UserId != completionDetailsDto.UserId)
            throw new AppException(GeneralErrors.AccessDeniedFor<PlannedTask>());

        
        task.Complete(completionDetailsDto.ActualDuration, completionDetailsDto.Mood);

        await _taskRepository.SaveChangesAsync(cancellationToken);

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> UpdateCompletionDetails(CompletionDetailsDto completionDetailsDto, CancellationToken cancellationToken = default)
    {
        PlannedTask? task = await _taskRepository.GetByIdAsync(completionDetailsDto.Id, cancellationToken);
        if (task is null)
            throw new AppException(GeneralErrors.NotFoundFor<PlannedTask>());
        if (task.UserId != completionDetailsDto.UserId)
            throw new AppException(GeneralErrors.AccessDeniedFor<PlannedTask>());

        
        task.UpdateCompletionDetails(completionDetailsDto.ActualDuration, completionDetailsDto.Mood);

        await _taskRepository.SaveChangesAsync(cancellationToken);

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> ReopenTask(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        PlannedTask? task = await _taskRepository.GetByIdAsync(id, cancellationToken);
        if (task is null)
            throw new AppException(GeneralErrors.NotFoundFor<PlannedTask>());
        if (task.UserId != userId)
            throw new AppException(GeneralErrors.AccessDeniedFor<PlannedTask>());
        
        task.Reopen();

        await _taskRepository.SaveChangesAsync(cancellationToken);

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> CancelTask(Guid id, Guid userId, CancellationToken cancellationToken = default)
    {
        PlannedTask? task = await _taskRepository.GetByIdAsync(id, cancellationToken);
        if (task is null)
            throw new AppException(GeneralErrors.NotFoundFor<PlannedTask>());
        if (task.UserId != userId)
            throw new AppException(GeneralErrors.AccessDeniedFor<PlannedTask>());
        
        task.Cancel();

        await _taskRepository.SaveChangesAsync(cancellationToken);

        return MapToResponseDto(task);
    }

    public async Task DeleteTask(Guid id,Guid userId, CancellationToken cancellationToken = default)
    {
        PlannedTask? task = await _taskRepository.GetByIdAsync(id, cancellationToken);
        if (task is null)
            throw new AppException(GeneralErrors.NotFoundFor<PlannedTask>());
        if (task.UserId != userId)
            throw new AppException(GeneralErrors.AccessDeniedFor<PlannedTask>());
        
        await _taskRepository.DeleteAsync(task, cancellationToken);
        await _taskRepository.SaveChangesAsync(cancellationToken);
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