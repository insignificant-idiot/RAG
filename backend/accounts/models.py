from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.db import models
from django.core.exceptions import ValidationError

class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", "ADMIN")

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, password, **extra_fields)
    
class CustomUser(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [
        ("USER", "User"),
        ("AGENT", "Agent"),
        ("ADMIN", "Admin"),
    ]

    email = models.EmailField(unique=True)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='USER')
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    objects: CustomUserManager = CustomUserManager()
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    @property
    def is_admin(self):
        return self.role == "ADMIN"
    
    @property
    def is_agent(self):
        return self.role == "AGENT"

    def clean(self):
        """
        Prevent invalid role/profile combinations at model level.
        """
        if self.role != "AGENT" and hasattr(self, "agent_profile"):
            raise ValidationError("Non-agent users cannot have an AgentProfile.")

    def save(self, *args, **kwargs):
        """
        Enforce cleanup when role changes away from AGENT.
        """
        super().save(*args, **kwargs)
        # If user is no longer agent, remove profile if it exists
        if self.role != "AGENT" and hasattr(self, "agent_profile"):
            self.agent_profile.delete() # type: ignore

    def __str__(self):
        return self.email
    
class AgentProfile(models.Model):
    DEPARTMENT_CHOICES = [ 
        ('IT', 'IT'), 
        ('HR', 'HR'), 
        ('Facilities', 'Facilities'), 
    ]
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='agent_profile')
    department = models.CharField(max_length=20, choices=DEPARTMENT_CHOICES)
    employee_id = models.CharField(max_length=50, unique=True)

    def clean(self):
        """
        Ensure only AGENT users can have a profile.
        """
        if self.user.role != "AGENT":
            raise ValidationError("AgentProfile can only be created for AGENT users.")

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)
    

    def __str__(self):
        return f"{self.user.email} - {self.department}"