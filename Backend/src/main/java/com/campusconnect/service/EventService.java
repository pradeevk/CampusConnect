package com.campusconnect.service;

import com.campusconnect.dto.EventRegistrationResponseDTO;
import com.campusconnect.dto.EventRequestDTO;
import com.campusconnect.dto.EventResponseDTO;
import com.campusconnect.model.CampusEvent;
import com.campusconnect.model.EventRegistration;
import com.campusconnect.repository.EventRegistrationRepository;
import com.campusconnect.repository.EventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;

    public EventResponseDTO createEvent(
            EventRequestDTO request,
            String userId,
            String userName) {

        validateEventDates(request);

        CampusEvent event = new CampusEvent();

        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setCategory(request.getCategory());
        event.setDepartment(request.getDepartment());
        event.setVenue(request.getVenue());
        event.setStartAt(request.getStartAt());
        event.setEndAt(request.getEndAt());
        event.setRegistrationDeadline(request.getRegistrationDeadline());
        event.setCapacity(request.getCapacity());
        event.setCreatedBy(userId);
        event.setCreatedByName(userName);
        event.setPublished(false);
        event.setCancelled(false);
        event.setRegisteredCount(0);
        event.setCreatedAt(Instant.now());
        event.setUpdatedAt(Instant.now());

        return mapToEventResponse(eventRepository.save(event));
    }

    public Page<EventResponseDTO> getAllEvents(int page, int size) {

        return eventRepository.findAll(createPageable(page, size))
                .map(this::mapToEventResponse);
    }

    public Page<EventResponseDTO> getPublishedEvents(int page, int size) {

        return eventRepository
                .findByPublishedTrueAndCancelledFalse(createPageable(page, size))
                .map(this::mapToEventResponse);
    }

    public EventResponseDTO getEventById(String id) {
        return mapToEventResponse(findEvent(id));
    }

    public EventResponseDTO updateEvent(
            String id,
            EventRequestDTO request,
            String userId,
            boolean isAdmin) {

        CampusEvent event = findEvent(id);

        validateOwnership(event, userId, isAdmin);
        validateEventDates(request);

        if (event.getRegisteredCount() > 0 &&
                (request.getStartAt().isBefore(Instant.now())
                        || request.getRegistrationDeadline().isBefore(Instant.now()))) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cannot change dates to past dates after registrations"
            );
        }

        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setCategory(request.getCategory());
        event.setDepartment(request.getDepartment());
        event.setVenue(request.getVenue());
        event.setStartAt(request.getStartAt());
        event.setEndAt(request.getEndAt());
        event.setRegistrationDeadline(request.getRegistrationDeadline());
        event.setCapacity(request.getCapacity());
        event.setUpdatedAt(Instant.now());

        if (event.getRegisteredCount() > event.getCapacity()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Capacity cannot be lower than existing registrations"
            );
        }

        return mapToEventResponse(eventRepository.save(event));
    }

    public EventResponseDTO updatePublishStatus(
            String id,
            boolean published,
            String userId,
            boolean isAdmin) {

        CampusEvent event = findEvent(id);

        validateOwnership(event, userId, isAdmin);

        if (published && event.isCancelled()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cancelled events cannot be published"
            );
        }

        if (published && !event.getRegistrationDeadline().isAfter(Instant.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Registration deadline has passed"
            );
        }

        event.setPublished(published);
        event.setUpdatedAt(Instant.now());

        return mapToEventResponse(eventRepository.save(event));
    }

    public EventResponseDTO cancelEvent(
            String id,
            String userId,
            boolean isAdmin) {

        CampusEvent event = findEvent(id);

        validateOwnership(event, userId, isAdmin);

        event.setCancelled(true);
        event.setPublished(false);
        event.setUpdatedAt(Instant.now());

        return mapToEventResponse(eventRepository.save(event));
    }

    public void deleteEvent(
            String id,
            String userId,
            boolean isAdmin) {

        CampusEvent event = findEvent(id);

        validateOwnership(event, userId, isAdmin);

        if (event.getRegisteredCount() > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete an event with registrations. Cancel it instead."
            );
        }

        eventRepository.delete(event);
    }

    @Transactional
    public EventRegistrationResponseDTO registerForEvent(
            String eventId,
            String studentId,
            String studentName,
            String studentEmail) {

        CampusEvent event = findEvent(eventId);

        if (!event.isPublished() || event.isCancelled()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This event is not available for registration"
            );
        }

        if (!event.getRegistrationDeadline().isAfter(Instant.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Registration deadline has passed"
            );
        }

        if (!event.getStartAt().isAfter(Instant.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This event has already started"
            );
        }

        if (registrationRepository.existsByEventIdAndStudentIdAndCancelledAtIsNull(
                eventId, studentId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You are already registered for this event"
            );
        }

        long registered = registrationRepository
                .countByEventIdAndCancelledAtIsNull(eventId);

        if (registered >= event.getCapacity()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Event registration is full"
            );
        }

        EventRegistration registration = registrationRepository
                .findByEventIdAndStudentId(eventId, studentId)
                .orElseGet(EventRegistration::new);

        registration.setEventId(eventId);
        registration.setEventTitle(event.getTitle());
        registration.setStudentId(studentId);
        registration.setStudentName(studentName);
        registration.setStudentEmail(studentEmail);
        registration.setAttended(false);
        registration.setRegisteredAt(Instant.now());
        registration.setCancelledAt(null);

        try {
            EventRegistration saved = registrationRepository.save(registration);

            event.setRegisteredCount((int) registered + 1);
            event.setUpdatedAt(Instant.now());
            eventRepository.save(event);

            return mapToRegistrationResponse(saved);

        } catch (DuplicateKeyException exception) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Registration already exists"
            );
        }
    }

    public EventRegistrationResponseDTO cancelRegistration(
            String eventId,
            String studentId) {

        EventRegistration registration = registrationRepository
                .findByEventIdAndStudentIdAndCancelledAtIsNull(eventId, studentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Active registration not found"
                ));

        CampusEvent event = findEvent(eventId);

        if (!event.getStartAt().isAfter(Instant.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Registration cannot be cancelled after the event starts"
            );
        }

        registration.setCancelledAt(Instant.now());

        EventRegistration saved = registrationRepository.save(registration);

        long registered = registrationRepository
                .countByEventIdAndCancelledAtIsNull(eventId);

        event.setRegisteredCount((int) registered);
        event.setUpdatedAt(Instant.now());

        eventRepository.save(event);

        return mapToRegistrationResponse(saved);
    }

    public Page<EventRegistrationResponseDTO> getEventParticipants(
            String eventId,
            int page,
            int size) {

        findEvent(eventId);

        return registrationRepository
                .findByEventIdAndCancelledAtIsNull(
                        eventId,
                        createPageable(page, size)
                )
                .map(this::mapToRegistrationResponse);
    }

    public Page<EventRegistrationResponseDTO> getMyRegistrations(
            String studentId,
            int page,
            int size) {

        return registrationRepository
                .findByStudentIdAndCancelledAtIsNull(
                        studentId,
                        createPageable(page, size)
                )
                .map(this::mapToRegistrationResponse);
    }

    public EventRegistrationResponseDTO markAttendance(
            String eventId,
            String registrationId,
            boolean attended) {

        CampusEvent event = findEvent(eventId);

        if (event.getStartAt().isAfter(Instant.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Attendance can only be marked after the event starts"
            );
        }

        EventRegistration registration = registrationRepository
                .findById(registrationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Registration not found"
                ));

        if (!registration.getEventId().equals(eventId)
                || registration.getCancelledAt() != null) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Active event registration not found"
            );
        }

        registration.setAttended(attended);

        return mapToRegistrationResponse(
                registrationRepository.save(registration)
        );
    }

    private CampusEvent findEvent(String id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Event not found"
                ));
    }

    private void validateOwnership(
            CampusEvent event,
            String userId,
            boolean isAdmin) {

        if (!isAdmin && !event.getCreatedBy().equals(userId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot manage another user's event"
            );
        }
    }

    private void validateEventDates(EventRequestDTO request) {

        Instant now = Instant.now();

        if (!request.getEndAt().isAfter(request.getStartAt())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Event end time must be after start time"
            );
        }

        if (!request.getRegistrationDeadline().isBefore(request.getStartAt())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Registration deadline must be before event start"
            );
        }

        if (!request.getStartAt().isAfter(now)
                || !request.getRegistrationDeadline().isAfter(now)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Event dates must be in the future"
            );
        }
    }

    private Pageable createPageable(int page, int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination values"
            );
        }

        return PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );
    }

    private EventResponseDTO mapToEventResponse(CampusEvent event) {

        return EventResponseDTO.builder()
                .id(event.getId())
                .title(event.getTitle())
                .description(event.getDescription())
                .category(event.getCategory())
                .department(event.getDepartment())
                .venue(event.getVenue())
                .startAt(event.getStartAt())
                .endAt(event.getEndAt())
                .registrationDeadline(event.getRegistrationDeadline())
                .capacity(event.getCapacity())
                .registeredCount(event.getRegisteredCount())
                .availableSeats(Math.max(
                        event.getCapacity() - event.getRegisteredCount(), 0
                ))
                .createdBy(event.getCreatedBy())
                .createdByName(event.getCreatedByName())
                .published(event.isPublished())
                .cancelled(event.isCancelled())
                .createdAt(event.getCreatedAt())
                .updatedAt(event.getUpdatedAt())
                .build();
    }

    private EventRegistrationResponseDTO mapToRegistrationResponse(
            EventRegistration registration) {

        return EventRegistrationResponseDTO.builder()
                .id(registration.getId())
                .eventId(registration.getEventId())
                .eventTitle(registration.getEventTitle())
                .studentId(registration.getStudentId())
                .studentName(registration.getStudentName())
                .studentEmail(registration.getStudentEmail())
                .attended(registration.isAttended())
                .registeredAt(registration.getRegisteredAt())
                .cancelledAt(registration.getCancelledAt())
                .build();
    }
}