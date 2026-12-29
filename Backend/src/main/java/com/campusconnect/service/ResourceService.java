package com.campusconnect.service;

import com.campusconnect.dto.ResourceRequestDTO;
import com.campusconnect.dto.ResourceResponseDTO;
import com.campusconnect.model.LearningResource;
import com.campusconnect.repository.LearningResourceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ResourceService {

    private final LearningResourceRepository resourceRepository;
    private final MongoTemplate mongoTemplate;

    @Value("${app.file.upload-dir:uploads/resources}")
    private String uploadDirectory;

    private static final long MAX_FILE_SIZE = 20 * 1024 * 1024;

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "pdf", "doc", "docx", "ppt", "pptx",
            "xls", "xlsx", "txt", "png", "jpg", "jpeg"
    );

    public ResourceResponseDTO uploadResource(
            ResourceRequestDTO request,
            MultipartFile file,
            String userId,
            String userName) {

        validateFile(file);

        String originalFileName = StringUtils.cleanPath(
                file.getOriginalFilename() == null
                        ? "file"
                        : file.getOriginalFilename()
        );

        String extension = getExtension(originalFileName);
        String storageFileName = UUID.randomUUID() + "." + extension;

        try {
            Path directory = Paths.get(uploadDirectory).toAbsolutePath().normalize();
            Files.createDirectories(directory);

            Path destination = directory.resolve(storageFileName).normalize();

            if (!destination.startsWith(directory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid file path"
                );
            }

            Files.copy(file.getInputStream(), destination);

            LearningResource resource = new LearningResource();

            resource.setTitle(request.getTitle());
            resource.setDescription(request.getDescription());
            resource.setSubject(request.getSubject());
            resource.setDepartment(request.getDepartment());
            resource.setCategory(request.getCategory());
            resource.setOriginalFileName(originalFileName);
            resource.setStorageFileName(storageFileName);
            resource.setContentType(
                    file.getContentType() == null
                            ? "application/octet-stream"
                            : file.getContentType()
            );
            resource.setFileSize(file.getSize());
            resource.setUploadedBy(userId);
            resource.setUploadedByName(userName);
            resource.setCreatedAt(Instant.now());
            resource.setUpdatedAt(Instant.now());

            return mapToResponse(resourceRepository.save(resource));

        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to upload file"
            );
        }
    }

    public Page<ResourceResponseDTO> getResources(
            String keyword,
            String department,
            String category,
            int page,
            int size,
            String sortBy,
            String direction) {

        Set<String> allowedSortFields = Set.of(
                "title", "subject", "department", "category", "createdAt"
        );

        if (!allowedSortFields.contains(sortBy)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid sorting field"
            );
        }

        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination values"
            );
        }

        Sort.Direction sortDirection;

        try {
            sortDirection = Sort.Direction.fromString(direction);
        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid sort direction"
            );
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(sortDirection, sortBy)
        );

        List<Criteria> criteriaList = new ArrayList<>();

        if (StringUtils.hasText(keyword)) {
            String searchPattern = ".*" + java.util.regex.Pattern.quote(keyword) + ".*";

            criteriaList.add(new Criteria().orOperator(
                    Criteria.where("title").regex(searchPattern, "i"),
                    Criteria.where("subject").regex(searchPattern, "i"),
                    Criteria.where("description").regex(searchPattern, "i")
            ));
        }

        if (StringUtils.hasText(department)) {
            criteriaList.add(
                    Criteria.where("department").regex(
                            "^" + java.util.regex.Pattern.quote(department) + "$",
                            "i"
                    )
            );
        }

        if (StringUtils.hasText(category)) {
            criteriaList.add(
                    Criteria.where("category").regex(
                            "^" + java.util.regex.Pattern.quote(category) + "$",
                            "i"
                    )
            );
        }

        Query query = new Query();

        if (!criteriaList.isEmpty()) {
            query.addCriteria(
                    new Criteria().andOperator(criteriaList.toArray(new Criteria[0]))
            );
        }

        long total = mongoTemplate.count(
                Query.of(query).limit(-1).skip(-1),
                LearningResource.class
        );

        List<LearningResource> resources = mongoTemplate.find(
                query.with(pageable),
                LearningResource.class
        );

        List<ResourceResponseDTO> response = resources.stream()
                .map(this::mapToResponse)
                .toList();

        return new PageImpl<>(response, pageable, total);
    }

    public ResourceResponseDTO getResourceById(String id) {
        return mapToResponse(findResource(id));
    }

    public ResourceResponseDTO updateResource(
            String id,
            ResourceRequestDTO request,
            String userId,
            boolean isAdmin) {

        LearningResource resource = findResource(id);

        validateOwnership(resource, userId, isAdmin);

        resource.setTitle(request.getTitle());
        resource.setDescription(request.getDescription());
        resource.setSubject(request.getSubject());
        resource.setDepartment(request.getDepartment());
        resource.setCategory(request.getCategory());
        resource.setUpdatedAt(Instant.now());

        return mapToResponse(resourceRepository.save(resource));
    }

    public FileSystemResource downloadResource(String id) {

        LearningResource resource = findResource(id);

        Path filePath = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize()
                .resolve(resource.getStorageFileName())
                .normalize();

        if (!Files.exists(filePath) || !filePath.startsWith(
                Paths.get(uploadDirectory).toAbsolutePath().normalize())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Resource file not found"
            );
        }

        return new FileSystemResource(filePath);
    }

    public ResourceResponseDTO getDownloadDetails(String id) {
        return mapToResponse(findResource(id));
    }

    public void deleteResource(
            String id,
            String userId,
            boolean isAdmin) {

        LearningResource resource = findResource(id);

        validateOwnership(resource, userId, isAdmin);

        Path filePath = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize()
                .resolve(resource.getStorageFileName())
                .normalize();

        try {
            Files.deleteIfExists(filePath);
            resourceRepository.delete(resource);
        } catch (IOException exception) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Unable to delete resource file"
            );
        }
    }

    private LearningResource findResource(String id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Resource not found"
                ));
    }

    private void validateOwnership(
            LearningResource resource,
            String userId,
            boolean isAdmin) {

        if (!isAdmin && !resource.getUploadedBy().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot modify another user's resource"
            );
        }
    }

    private void validateFile(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Please select a file"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Maximum file size is 20 MB"
            );
        }

        String extension = getExtension(file.getOriginalFilename());

        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported file format"
            );
        }
    }

    private String getExtension(String fileName) {

        if (fileName == null || !fileName.contains(".")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "File extension is required"
            );
        }

        return fileName.substring(fileName.lastIndexOf('.') + 1)
                .toLowerCase(Locale.ROOT);
    }

    private ResourceResponseDTO mapToResponse(LearningResource resource) {

        return ResourceResponseDTO.builder()
                .id(resource.getId())
                .title(resource.getTitle())
                .description(resource.getDescription())
                .subject(resource.getSubject())
                .department(resource.getDepartment())
                .category(resource.getCategory())
                .originalFileName(resource.getOriginalFileName())
                .contentType(resource.getContentType())
                .fileSize(resource.getFileSize())
                .uploadedBy(resource.getUploadedBy())
                .uploadedByName(resource.getUploadedByName())
                .createdAt(resource.getCreatedAt())
                .updatedAt(resource.getUpdatedAt())
                .build();
    }
}