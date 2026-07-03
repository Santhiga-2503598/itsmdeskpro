package com.itsm.deskpro.config;

import com.itsm.deskpro.entity.User;
import com.itsm.deskpro.enums.Role;
import com.itsm.deskpro.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) return;

        seed("Admin User",        "admin@itsm.com",          Role.ADMIN,          "Admin@123");
        seed("End User Alice",    "alice@itsm.com",          Role.END_USER,       "Alice@123");
        seed("L1 Engineer Bob",   "bob.l1@itsm.com",         Role.L1_SUPPORT,     "Bob@123");
        seed("L2 Engineer Carol", "carol.l2@itsm.com",       Role.L2_SUPPORT,     "Carol@123");
        seed("L3 Engineer Dave",  "dave.l3@itsm.com",        Role.L3_SUPPORT,     "Dave@123");
        seed("Change Manager Eve","eve.cm@itsm.com",         Role.CHANGE_MANAGER, "Eve@123");
        seed("Asset Manager Frank","frank.am@itsm.com",      Role.ASSET_MANAGER,  "Frank@123");

        log.info("=== ITSMDeskPro Seed Users Created ===");
        log.info("ADMIN         : admin@itsm.com      / Admin@123");
        log.info("END_USER      : alice@itsm.com      / Alice@123");
        log.info("L1_SUPPORT    : bob.l1@itsm.com     / Bob@123");
        log.info("L2_SUPPORT    : carol.l2@itsm.com   / Carol@123");
        log.info("L3_SUPPORT    : dave.l3@itsm.com    / Dave@123");
        log.info("CHANGE_MANAGER: eve.cm@itsm.com     / Eve@123");
        log.info("ASSET_MANAGER : frank.am@itsm.com   / Frank@123");
        log.info("Swagger UI    : http://localhost:8080/swagger-ui.html");
    }

    private void seed(String name, String email, Role role, String password) {
        userRepository.save(User.builder()
                .name(name).email(email).role(role)
                .password(passwordEncoder.encode(password))
                .build());
    }
}
