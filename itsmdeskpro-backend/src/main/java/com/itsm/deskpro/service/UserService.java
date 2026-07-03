package com.itsm.deskpro.service;

import com.itsm.deskpro.entity.User;
import com.itsm.deskpro.enums.Role;
import com.itsm.deskpro.enums.UserStatus;

import java.util.List;

public interface UserService {
    List<User> getAllUsers();
    User getUserById(Long id);
    User updateUserStatus(Long id, UserStatus status);
    User updateUserRole(Long id, Role role);
    void deleteUser(Long id);
    List<User> getUsersByRole(Role role);
}
