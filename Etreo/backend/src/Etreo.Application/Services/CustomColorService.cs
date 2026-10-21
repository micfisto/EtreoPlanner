using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs;
using Etreo.Application.DTOs.CustomColorDtos;
using Etreo.Application.Errors;
using Etreo.Domain.Entities;
using Etreo.Domain.Errors;

namespace Etreo.Application.Services;

public class CustomColorService
{
    private readonly ICustomColorRepository _customColorRepository;

    public CustomColorService(ICustomColorRepository customColorRepository)
    {
        _customColorRepository = customColorRepository;
    }

    public async Task<CustomColorResponseDto> CreateCustomColorAsync(CustomColorRequestDto request,
        CancellationToken cancellationToken = default)
    {
        CustomColor customColor = new CustomColor(request.Code, request.Value);
        await _customColorRepository.AddAsync(customColor, cancellationToken);
        await _customColorRepository.SaveChangesAsync(cancellationToken);
        return MapToColorResponseDto(customColor);
    }

    public async Task<CustomColorResponseDto> UpdateCustomColorAsync(Guid id, UpdateCustomColorDto update,
        CancellationToken cancellationToken = default)
    {
        CustomColor customColor = await GetColorByIdAsync(id, cancellationToken);

        if (!string.IsNullOrWhiteSpace(update.Code))
            customColor.ChangeCode(update.Code);
        if (!string.IsNullOrWhiteSpace(update.Value))
            customColor.ChangeValue(update.Value);

        await _customColorRepository.SaveChangesAsync(cancellationToken);
        return MapToColorResponseDto(customColor);
    }

    public async Task DeleteCustomColorAsync(Guid id, CancellationToken cancellationToken = default)
    {
        CustomColor customColor = await GetColorByIdAsync(id, cancellationToken);
        await _customColorRepository.DeleteAsync(customColor, cancellationToken);
        await _customColorRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task<CustomColor> GetColorByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        CustomColor? customColor = await _customColorRepository.GetByIdAsync(id, cancellationToken);
        if (customColor is null)
            throw new AppException(GeneralErrors.NotFoundFor<CustomColor>());

        return customColor;
    }

    private static CustomColorResponseDto MapToColorResponseDto(CustomColor customColor)
    {
        return new CustomColorResponseDto(
            customColor.Id,
            customColor.Code,
            customColor.Value
        );
    }
}