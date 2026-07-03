package com.itsm.deskpro.dto.request;

import com.itsm.deskpro.enums.NoteType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record IncidentNoteRequest(
        @NotBlank String noteText,
        @NotNull NoteType noteType
) {}
