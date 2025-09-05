import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";

interface ConsentType {
  id: string;
  label: string;
  description: string;
  required: boolean;
}

interface ConsentFlowProps {
  childId: string;
  familyId: string;
  onComplete?: (consentData: ConsentData) => void;
}

interface ConsentData {
  consents: { [key: string]: boolean };
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  notes: string;
}

interface SubmissionState {
  loading: boolean;
  success: boolean;
  error: string | null;
}

const CONSENT_TYPES: ConsentType[] = [
  {
    id: "data_collection",
    label: "Data Collection",
    description:
      "Allow collection of educational progress data and usage analytics",
    required: true,
  },
  {
    id: "educational_content",
    label: "Educational Content Access",
    description:
      "Grant access to age-appropriate educational materials and activities",
    required: true,
  },
  {
    id: "communication",
    label: "Communication Features",
    description:
      "Enable supervised chat and messaging features within the platform",
    required: false,
  },
  {
    id: "photos_videos",
    label: "Photos & Videos",
    description:
      "Allow uploading and sharing of photos/videos for educational activities",
    required: false,
  },
  {
    id: "location_sharing",
    label: "Location Services",
    description: "Enable location-based learning experiences and local content",
    required: false,
  },
];

export default function ConsentFlow({
  childId,
  familyId,
  onComplete,
}: ConsentFlowProps) {
  const [consents, setConsents] = useState<{ [key: string]: boolean }>({});
  const [emergencyContact, setEmergencyContact] = useState({
    name: "",
    phone: "",
    relationship: "",
  });
  const [notes, setNotes] = useState("");
  const [submissionState, setSubmissionState] = useState<SubmissionState>({
    loading: false,
    success: false,
    error: null,
  });

  // Initialize consents state
  useEffect(() => {
    const initialConsents: { [key: string]: boolean } = {};
    CONSENT_TYPES.forEach((type) => {
      initialConsents[type.id] = type.required;
    });
    setConsents(initialConsents);
  }, []);

  const handleConsentChange = (consentId: string, checked: boolean) => {
    setConsents((prev) => ({
      ...prev,
      [consentId]: checked,
    }));
  };

  const handleEmergencyContactChange = (field: string, value: string) => {
    setEmergencyContact((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const isFormValid = () => {
    // Check required consents
    const requiredConsentsValid = CONSENT_TYPES.filter(
      (type) => type.required,
    ).every((type) => consents[type.id]);

    // Check emergency contact required fields
    const emergencyContactValid =
      emergencyContact.name.trim() !== "" &&
      emergencyContact.phone.trim() !== "" &&
      emergencyContact.relationship.trim() !== "";

    return requiredConsentsValid && emergencyContactValid;
  };

  const handleSubmit = async () => {
    if (!isFormValid()) {
      setSubmissionState({
        loading: false,
        success: false,
        error: "Please complete all required fields and consents.",
      });
      return;
    }

    setSubmissionState({ loading: true, success: false, error: null });

    try {
      const consentData: ConsentData = {
        consents,
        emergencyContact,
        notes,
      };

      const response = await fetch("/api/consent/grant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          childId,
          familyId,
          ...consentData,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to submit consent");
      }

      const result = await response.json();

      setSubmissionState({ loading: false, success: true, error: null });

      if (onComplete) {
        onComplete(consentData);
      }
    } catch (error) {
      setSubmissionState({
        loading: false,
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    }
  };

  if (submissionState.success) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-green-600">
            Consent Submitted Successfully
          </CardTitle>
          <CardDescription>
            Thank you for providing your consent. Your child can now access the
            educational platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertDescription>
              All consent preferences have been recorded and can be updated at
              any time in your parent dashboard.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Parental Consent & Safety Setup</CardTitle>
        <CardDescription>
          Please review and provide consent for your child's participation in
          our educational platform. This ensures COPPA compliance and helps us
          provide a safe learning environment.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Consent Types */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Consent Permissions</h3>
          {CONSENT_TYPES.map((type) => (
            <div
              key={type.id}
              className="flex items-start space-x-3 p-3 border rounded-lg"
            >
              <Checkbox
                id={type.id}
                checked={consents[type.id] || false}
                onCheckedChange={(checked) =>
                  handleConsentChange(type.id, checked as boolean)
                }
                disabled={type.required}
              />
              <div className="flex-1">
                <Label
                  htmlFor={type.id}
                  className={`text-sm font-medium ${type.required ? "text-red-600" : ""}`}
                >
                  {type.label} {type.required && "*"}
                </Label>
                <p className="text-sm text-gray-600 mt-1">{type.description}</p>
              </div>
            </div>
          ))}
          <p className="text-xs text-gray-500">
            * Required for platform access
          </p>
        </div>

        {/* Emergency Contact */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">
            Emergency Contact Information *
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="emergency-name">Full Name *</Label>
              <Input
                id="emergency-name"
                value={emergencyContact.name}
                onChange={(e) =>
                  handleEmergencyContactChange("name", e.target.value)
                }
                placeholder="Enter contact name"
                required
              />
            </div>
            <div>
              <Label htmlFor="emergency-phone">Phone Number *</Label>
              <Input
                id="emergency-phone"
                type="tel"
                value={emergencyContact.phone}
                onChange={(e) =>
                  handleEmergencyContactChange("phone", e.target.value)
                }
                placeholder="Enter phone number"
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="emergency-relationship">
              Relationship to Child *
            </Label>
            <Input
              id="emergency-relationship"
              value={emergencyContact.relationship}
              onChange={(e) =>
                handleEmergencyContactChange("relationship", e.target.value)
              }
              placeholder="e.g., Grandmother, Family Friend"
              required
            />
          </div>
        </div>

        {/* Additional Notes */}
        <div className="space-y-2">
          <Label htmlFor="notes">Additional Notes (Optional)</Label>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any special considerations, medical information, or preferences..."
            rows={4}
          />
        </div>

        {/* Error Display */}
        {submissionState.error && (
          <Alert variant="destructive">
            <AlertDescription>{submissionState.error}</AlertDescription>
          </Alert>
        )}
      </CardContent>

      <CardFooter className="flex flex-col space-y-3">
        <Button
          onClick={handleSubmit}
          disabled={!isFormValid() || submissionState.loading}
          className="w-full"
        >
          {submissionState.loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting Consent...
            </>
          ) : (
            "Submit Consent & Proceed"
          )}
        </Button>

        <p className="text-xs text-center text-gray-500">
          By submitting, you acknowledge that you are the legal guardian and
          consent to the terms outlined above. You can modify these preferences
          at any time in your parent dashboard.
        </p>
      </CardFooter>
    </Card>
  );
}
