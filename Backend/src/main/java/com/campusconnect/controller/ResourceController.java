package com.campusconnect.controller;

import com.campusconnect.dto.ResourceRequestDTO;
import com.campusconnect.dto.ResourceResponseDTO;
import com.campusconnect.service.ResourceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.data.domain.Page;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/resources")
@RequiredArgsConstructor
public class ResourceController {

    private final ResourceService resourceService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<ResourceResponseDTO> uploadResource(
            @Valid @ModelAttribute ResourceRequestDTO request,
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal Jwt jwt) {

        ResourceResponseDTO response = resourceService.uploadResource(
                request,
                file,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsString("name")
        );

        return ResponseEntity.status(201).body(response);
    }

    @GetMapping
    @PreAuthorize("isAuthenticated()")
    public Page<ResourceResponseDTO> getResources(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction) {

        return resourceService.getResources(
                keyword,
                department,
                category,
                page,
                size,
                sortBy,
                direction
        );
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResourceResponseDTO getResourceById(@PathVariable String id) {
        return resourceService.getResourceById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResourceResponseDTO updateResource(
            @PathVariable String id,
            @Valid @RequestBody ResourceRequestDTO request,
            @AuthenticationPrincipal Jwt jwt) {

        return resourceService.updateResource(
                id,
                request,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsStringList("authorities").contains("ROLE_ADMIN")
        );
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<FileSystemResource> downloadResource(
            @PathVariable String id) {

        ResourceResponseDTO details = resourceService.getDownloadDetails(id);
        FileSystemResource file = resourceService.downloadResource(id);

        String encodedFileName = URLEncoder.encode(
                details.getOriginalFileName(),
                StandardCharsets.UTF_8
        ).replace("+", "%20");

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .contentLength(details.getFileSize())
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename*=UTF-8''" + encodedFileName
                )
                .body(file);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    public ResponseEntity<Void> deleteResource(
            @PathVariable String id,
            @AuthenticationPrincipal Jwt jwt) {

        resourceService.deleteResource(
                id,
                jwt.getClaimAsString("userId"),
                jwt.getClaimAsStringList("authorities").contains("ROLE_ADMIN")
        );

        return ResponseEntity.noContent().build();
    }
}