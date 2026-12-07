import { useDocumentTitle } from "@/lib/use-document-title";
import { useState, useEffect } from "react";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "../components/ui/input-otp";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../lib/store";

const Otp = () => {
  useDocumentTitle("Check your email");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const user = useAuthStore((state) => state.user);
  const { validateOTP, resendOTP } = useAuthStore();
  const navigate = useNavigate();

  // Countdown timer effect
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleVerify = async () => {
    if (!user?.email) {
      toast.error("Your sign-up session expired. Please sign up again.");
      navigate("/signup");
      return;
    }
    if (otp.length !== 6) {
      toast.error("Enter the 6-digit code from your email.");
      return;
    }

    setLoading(true);
    try {
      await validateOTP(user.email, otp);

      toast.success("Email verified");
      navigate("/dashboard");
    } catch (error) {
      toast.error("That code didn't work. Check it and try again, or send a new code.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (!user?.email) {
      toast.error("Your sign-up session expired. Please sign up again.");
      navigate("/signup");
      return;
    }

    if (countdown > 0) {
      return;
    }

    setResending(true);
    try {
      await resendOTP(user.email);
      toast.success("We sent a new code to your email.");
      setCountdown(30); // Start 30 second countdown
      setOtp(""); // Clear the OTP input
    } catch (error) {
      toast.error("We couldn't send a new code. Please try again.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[70vh] p-4">
      <Card className="w-full max-w-sm p-6 border-foreground shadow-none">
        <CardContent className="space-y-6">
          <div className="text-center">
            <h1 className="text-panel font-semibold">Check your email</h1>
            <p className="text-body text-muted-foreground mt-1">
              We sent you a 6-digit code. Enter it to verify your email.
            </p>
          </div>

          <InputOTP
            maxLength={6}
            value={otp}
            onChange={(val) => setOtp(val)}
            aria-label="6-digit code from your email"
            containerClassName="justify-center"
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>

          <Button
            className="w-full cursor-pointer"
            onClick={handleVerify}
            disabled={otp.length < 6 || loading}
          >
            {loading ? "Verifying…" : "Verify code"}
          </Button>

          <div className="text-center pt-4">
            <p className="text-body text-muted-foreground mb-2">
              Didn't receive the code?
            </p>
            <Button
              variant="link"
              className="text-foreground underline font-semibold p-0 h-auto"
              onClick={handleResendOTP}
              disabled={countdown > 0 || resending}
            >
              {resending
                ? "Sending..."
                : countdown > 0
                ? `Send a new code in ${countdown}s`
                : "Send a new code"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Otp;
