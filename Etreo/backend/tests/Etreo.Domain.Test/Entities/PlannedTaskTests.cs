using Etreo.Domain.Entities;
using Etreo.Domain.Enums;
using Etreo.Domain.Errors;
using FluentAssertions;

namespace Etreo.Domain.Test.Entities;

public class PlannedTaskTests
{
    /* TODO:корректное создание объекта:
     - UserId не пустой
     - Title не пустой
     - корректный Description и EstimateDuration


     */

    [Fact]
    public void Constructor_WithValidData_CreatesTask()
    {
        var userId = Guid.NewGuid();
        var title = "New title";

        var task = new PlannedTask(
            userId,
            title,
            "Description",
            DateTime.UtcNow.AddDays(1),
            null,
            TimeSpan.FromHours(2),
            Priority.UrgentNotImportant,
            null,
            null);

        task.UserId.Should().Be(userId);
        task.Title.Should().Be(title);
        task.Priority.Should().Be(Priority.UrgentNotImportant);
        task.Status.Should().Be(PlannedTaskStatus.Active);
    }

    [Fact]
    public void Constructor_WithInvalidTitle_CreatesTask()
    {
        var userId = Guid.NewGuid();

        Action act = () => new PlannedTask(
            userId,
            "",
            "Description",
            DateTime.UtcNow.AddDays(1),
            null,
            TimeSpan.FromHours(2),
            Priority.UrgentNotImportant,
            null,
            null);

        var exception = act.Should().Throw<DomainException>().Which;
        exception.Error.Should().Be(GeneralErrors.TitleEmpty);
    }

    [Fact]
    public void Constructor_WithInvalidDuration_CreatesTask()
    {
        var userId = Guid.NewGuid();
        var title = "New title";

        Action act = () => new PlannedTask(
            userId,
            title,
            "",
            DateTime.UtcNow.AddDays(1),
            null,
            TimeSpan.FromHours(-2),
            Priority.UrgentNotImportant,
            null,
            null
        );

        var exception = act.Should().Throw<DomainException>().Which;
        exception.Error.Should().Be(GeneralErrors.NegativeDuration);
    }
}