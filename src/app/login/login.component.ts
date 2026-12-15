import { Component, Output, EventEmitter, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  isLoginActive: boolean = true;
  userName: string = '';
  isLoading: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  passwordRules = {
    minLength: false,
    hasUpper: false,
    hasLower: false,
    hasDigit: false,
    hasSpecial: false,
  };

  brandStats = [
    // Facts about the product, not made-up user numbers.
    { val: '5', label: 'Engineering domains' },
    { val: '4', label: 'Coding languages' },
    { val: 'AI', label: 'Mock interviews' },
  ];

  @Output() messageSent = new EventEmitter<string>();

  constructor(private authService: AuthService, private router: Router, private route: ActivatedRoute) { }

  ngOnInit(): void {
    // Already logged in: don't show the login form again.
    if (typeof window !== 'undefined' && this.authService.isAuthenticated()) {
      this.router.navigateByUrl(this.redirectTarget());
    }
  }

  /** Where to go after login: the page that sent the user here (?returnUrl=...), else the home page. */
  private redirectTarget(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    return returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//') && !returnUrl.startsWith('/login')
      ? returnUrl
      : '/';
  }

  get passwordsMatch(): boolean {
    return !this.confirmPassword || this.password === this.confirmPassword;
  }

  get passwordValid(): boolean {
    return this.passwordRules.minLength && this.passwordRules.hasUpper
        && this.passwordRules.hasLower && this.passwordRules.hasDigit
        && this.passwordRules.hasSpecial;
  }

  checkPassword(): void {
    const p = this.password;
    this.passwordRules.minLength = p.length >= 8;
    this.passwordRules.hasUpper = /[A-Z]/.test(p);
    this.passwordRules.hasLower = /[a-z]/.test(p);
    this.passwordRules.hasDigit = /\d/.test(p);
    this.passwordRules.hasSpecial = /[@$!%*?&_#^()\[\]{}|;:,.<>?\/~`+\-=]/.test(p);
  }

  setMode(login: boolean) {
    this.isLoginActive = login;
    this.errorMessage = '';
    this.successMessage = '';
  }

  onSubmit() {
    this.isLoading = true;
    this.errorMessage = '';

    if (this.isLoginActive) {
      this.authService.login(this.email, this.password).subscribe({
        next: (response) => {
          this.isLoading = false;
          localStorage.setItem('userName', response.fullName);
          localStorage.setItem('email', response.email);
          localStorage.setItem('loginMessage', 'success');
          this.resetFields();
          // Full page load (not a router navigation) so the header and every page pick up the new login.
          // Reloading right after router.navigateByUrl() reloaded /login before the navigation finished.
          const target = this.redirectTarget();
          if (typeof window !== 'undefined') {
            window.location.assign(target);
          } else {
            this.router.navigateByUrl(target);
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.resetFields();
          this.errorMessage = error.message;
        },
      });
    } else {
      if (this.password !== this.confirmPassword) {
        this.isLoading = false;
        this.errorMessage = 'Passwords do not match!';
        return;
      }
      if (!this.passwordValid) {
        this.isLoading = false;
        this.errorMessage = 'Password does not meet all requirements.';
        return;
      }
      this.successMessage = '';
      this.errorMessage = '';
      this.authService.signup(this.email, this.password, this.userName).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.successMessage = response.message || 'Signup successful! Please check your email to verify your account.';
          this.isLoginActive = true;
          this.resetFields();
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.message;
          this.resetFields();
        },
      });
    }
  }

  toggleActiveState() {
    this.isLoginActive = !this.isLoginActive;
    this.errorMessage = '';
    this.successMessage = '';
  }

  private resetFields() {
    this.email = '';
    this.password = '';
    this.confirmPassword = '';
    this.userName = '';
  }
}
