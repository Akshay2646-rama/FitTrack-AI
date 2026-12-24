package com.fitness.userservice.service;
import com.fitness.userservice.dto.RegisterRequest;
import com.fitness.userservice.dto.UserResponse;
import com.fitness.userservice.model.User;
import com.fitness.userservice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {
    
private final UserRepository repository;
    
public UserResponse register(RegisterRequest request) {
        
// If the email already exists, return that user and save its current Keycloak id
        
// (the id changes if the Keycloak container is re-created)
        
var existing = repository.findByEmail(request.getEmail());
        
if (existing.isPresent()) {
            
User user = existing.get();
            
if (request.getKeycloakId() != null && !request.getKeycloakId().equals(user.getKeycloakId())) {
                
user.setKeycloakId(request.getKeycloakId());
                
user = repository.save(user);
            
}
            
return toResponse(user);
        
}
        
User user = new User();
        
user.setEmail(request.getEmail());
        
user.setPassword(request.getPassword());
        
user.setKeycloakId(request.getKeycloakId());
        
user.setFirstName(request.getFirstName());
        
user.setLastName(request.getLastName());
        
return toResponse(repository.save(user));
    
}
    
public UserResponse getUserProfile(String userId) {
        
User user = repository.findById(userId)
                
.or(() -> repository.findByKeycloakId(userId))
                
.orElseThrow(() -> new RuntimeException("User not found"));
        
return toResponse(user);
    
}
    
// Used by other services: "does this user exist?"
    
public boolean existsByKeycloakId(String keycloakId) {
        
log.info("Validating user {}", keycloakId);
        
return repository.existsByKeycloakId(keycloakId);
    
}
    
private UserResponse toResponse(User user) {
        
UserResponse r = new UserResponse();
        
r.setId(user.getId());
        
r.setKeycloakId(user.getKeycloakId());
        
r.setEmail(user.getEmail());
        
r.setFirstName(user.getFirstName());
        
r.setLastName(user.getLastName());
        
r.setCreatedAt(user.getCreatedAt());
        
r.setUpdatedAt(user.getUpdatedAt());
        
return r;
    
}
}
