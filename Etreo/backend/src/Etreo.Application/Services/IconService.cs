using Etreo.Application.Common.Interfaces;
using Etreo.Application.DTOs;
using Etreo.Application.DTOs.IconDtos;
using Etreo.Application.Errors;
using Etreo.Domain.Entities;
using Etreo.Domain.Errors;

namespace Etreo.Application.Services;

public class IconService
{
    private readonly IIconRepository _iconRepository;

    public IconService(IIconRepository iconRepository)
    {
        _iconRepository = iconRepository;
    }

    public async Task<IconResponseDto> CreateIconAsync(IconRequestDto request, CancellationToken cancellationToken = default)
    {
        Icon icon = new Icon(request.Code, request.FilePath);
        await _iconRepository.AddAsync(icon, cancellationToken);
        await _iconRepository.SaveChangesAsync(cancellationToken);
        return MapToIconResponseDto(icon);
    }

    public async Task<IconResponseDto> UpdateIconAsync(Guid id, UpdateIconDto update,
        CancellationToken cancellationToken = default)
    {
        Icon icon = await GetIconByIdAsync(id, cancellationToken);

        if (!string.IsNullOrWhiteSpace(update.Code))
            icon.ChangeCode(update.Code);

        if (!string.IsNullOrWhiteSpace(update.FilePath))
            icon.ChangeFilePath(update.FilePath);

        await _iconRepository.SaveChangesAsync(cancellationToken);
        return MapToIconResponseDto(icon);
    }

    public async Task DeleteIconAsync(Guid id, CancellationToken cancellationToken = default)
    {
        Icon icon = await GetIconByIdAsync(id, cancellationToken);
        await _iconRepository.DeleteAsync(icon, cancellationToken);
        await _iconRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task<Icon> GetIconByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        Icon? icon = await _iconRepository.GetByIdAsync(id, cancellationToken);
        if (icon is null)
            throw new AppException(GeneralErrors.NotFoundFor<Icon>());

        return icon;
    }

    private static IconResponseDto MapToIconResponseDto(Icon icon)
    {
        return new IconResponseDto(
            icon.Id,
            icon.Code,
            icon.FilePath);
    }
}