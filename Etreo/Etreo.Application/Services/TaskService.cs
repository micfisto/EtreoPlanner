using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs;
using Etreo.Domain.Entities;

namespace Etreo.Application.Services;

public class TaskService
{
    private readonly ITaskRepository _taskRepository;

    public TaskService(ITaskRepository taskRepository)
    {
        _taskRepository = taskRepository;
    }

    public async Task<TaskResponseDto> CreateTask(TaskRequestDto request)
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

        await _taskRepository.AddAsync(task);
        await _taskRepository.SaveChangesAsync();

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> UpdateTask(UpdateTask updateTask)
    {
        PlannedTask task = await _taskRepository.GetByIdAsync(updateTask.Id);

        task.UpdateTask(updateTask.Title, updateTask.Description, updateTask.Deadline, updateTask.EstimatedDuration,
            updateTask.Priority, updateTask.IconId, updateTask.ColorId);

        await _taskRepository.SaveChangesAsync();

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> CompleteTask(CompletionDetails completionDetails)
    {
        PlannedTask task = await _taskRepository.GetByIdAsync(completionDetails.Id);

        task.Complete(completionDetails.ActualDuration, completionDetails.Mood);

        await _taskRepository.SaveChangesAsync();

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> UpdateCompletionDetails(CompletionDetails completionDetails)
    {
        PlannedTask task = await _taskRepository.GetByIdAsync(completionDetails.Id);

        task.UpdateCompletionDetails(completionDetails.ActualDuration, completionDetails.Mood);

        await _taskRepository.SaveChangesAsync();

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> ReopenTask(Guid id)
    {
        PlannedTask task = await _taskRepository.GetByIdAsync(id);
        task.Reopen();

        await _taskRepository.SaveChangesAsync();

        return MapToResponseDto(task);
    }

    public async Task<TaskResponseDto> CancelTask(Guid id)
    {
        PlannedTask task = await _taskRepository.GetByIdAsync(id);
        task.Cancel();

        await _taskRepository.SaveChangesAsync();

        return MapToResponseDto(task);
    }

    public async Task DeleteTask(Guid id)
    {
        PlannedTask task = await _taskRepository.GetByIdAsync(id);
        await _taskRepository.DeleteAsync(task);
        await _taskRepository.SaveChangesAsync();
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