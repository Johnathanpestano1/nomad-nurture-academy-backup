import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
} from "lucide-react";
import { Alert, AlertDescription } from "../ui/alert";
import { useToast } from "../hooks/use-toast";

// Types based on the API structure
type ConsentType = "voiceInteraction" | "dataProcessing" | "safetyMonitoring";

interface Consent {
  id: string;
  family_id: string;
  child_id: string;
  consent_type: ConsentType;
  granted: boolean;
  granted_at: string | null;
  revoked_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
  metadata?: any;
}

interface ChildProfile {
  id: string;
  name: string;
  age: number;
}

interface ParentConsentManagerProps {
  familyId?: string;
  children?: ChildProfile[];
}

const CONSENT_TYPE_LABELS: Record<ConsentType, string> = {
  voiceInteraction: "Voice Interaction",
  dataProcessing: "Data Processing",
  safetyMonitoring: "Safety Monitoring",
};

const CONSENT_TYPE_DESCRIPTIONS: Record<ConsentType, string> = {
  voiceInteraction: "Allows voice-based interactions and recordings",
  dataProcessing: "Enables processing of educational and usage data",
  safetyMonitoring: "Monitors for safety and content filtering",
};

export const ParentConsentManager: React.FC<ParentConsentManagerProps> = ({
  familyId = "default-family-id",
  children = [],
}) => {
  const [consents, setConsents] = useState<Record<string, Consent[]>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const { toast } = useToast();

  // Set default child if available
  useEffect(() => {
    if (children.length > 0 && !selectedChild) {
      setSelectedChild(children[0].id);
    }
  }, [children, selectedChild]);

  // Fetch consents for selected child
  useEffect(() => {
    if (selectedChild) {
      fetchConsents(selectedChild);
    }
  }, [selectedChild]);

  const fetchConsents = async (childId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/consent/grant?familyId=${familyId}&childId=${childId}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.success) {
        setConsents((prev) => ({
          ...prev,
          [childId]: data.data.consents,
        }));
      } else {
        throw new Error(data.error || "Failed to fetch consents");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      setError(errorMessage);
      toast({
        title: "Error",
        description: `Failed to fetch consents: ${errorMessage}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const grantConsent = async (childId: string, consentType: ConsentType) => {
    try {
      const response = await fetch("/api/consent/grant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          familyId,
          childId,
          consentTypes: [consentType],
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast({
          title: "Success",
          description: "Consent granted successfully",
        });
        await fetchConsents(childId); // Refresh data
      } else {
        throw new Error(data.error || "Failed to grant consent");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      toast({
        title: "Error",
        description: `Failed to grant consent: ${errorMessage}`,
        variant: "destructive",
      });
    }
  };

  const revokeConsent = async (childId: string, consentType: ConsentType) => {
    try {
      const response = await fetch("/api/consent/grant", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          familyId,
          childId,
          consentTypes: [consentType],
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast({
          title: "Success",
          description: "Consent revoked successfully",
        });
        await fetchConsents(childId); // Refresh data
      } else {
        throw new Error(data.error || "Failed to revoke consent");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Unknown error occurred";
      toast({
        title: "Error",
        description: `Failed to revoke consent: ${errorMessage}`,
        variant: "destructive",
      });
    }
  };

  // Utility functions
  const getConsentStatus = (consent: Consent) => {
    if (consent.granted && !consent.revoked_at) {
      return {
        label: "Granted",
        className: "bg-green-100 text-green-800",
        icon: CheckCircle,
      };
    } else if (consent.revoked_at) {
      return {
        label: "Revoked",
        className: "bg-red-100 text-red-800",
        icon: XCircle,
      };
    } else {
      return {
        label: "Pending",
        className: "bg-yellow-100 text-yellow-800",
        icon: Clock,
      };
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleString();
  };

  const getMissingConsents = (childId: string) => {
    const childConsents = consents[childId] || [];
    const grantedTypes = new Set(
      childConsents
        .filter((c) => c.granted && !c.revoked_at)
        .map((c) => c.consent_type),
    );

    return Object.keys(CONSENT_TYPE_LABELS).filter(
      (type) => !grantedTypes.has(type as ConsentType),
    ) as ConsentType[];
  };

  const currentChild = children.find((c) => c.id === selectedChild);
  const currentChildConsents = selectedChild ? consents[selectedChild] || [] : [];
  const missingConsents = selectedChild ? getMissingConsents(selectedChild) : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Parental Consent Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {children.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                No child profiles found. Please add a child profile to manage consents.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Child Selector */}
              {children.length > 1 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Child:</label>
                  <div className="flex gap-2 flex-wrap">
                    {children.map((child) => (
                      <Button
                        key={child.id}
                        variant={selectedChild === child.id ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedChild(child.id)}
                      >
                        {child.name} ({child.age}y)
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {currentChild && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">
                    Consent Status for {currentChild.name}
                  </h3>

                  {/* Missing Consents Alert */}
                  {missingConsents.length > 0 && (
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="space-y-2">
                          <p>
                            Some consents are missing for {currentChild.name}. Grant
                            consents below to enable full functionality.
                          </p>
                          <div className="flex gap-2 flex-wrap">
                            {missingConsents.map((consentType) => (
                              <Button
                                key={consentType}
                                size="sm"
                                onClick={() => grantConsent(selectedChild!, consentType)}
                              >
                                Grant {CONSENT_TYPE_LABELS[consentType]}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Loading State */}
                  {loading && (
                    <div className="flex items-center justify-center py-8">
                      <RefreshCw className="w-6 h-6 animate-spin" />
                      <span className="ml-2">Loading consent data...</span>
                    </div>
                  )}

                  {/* Consents Table */}
                  {!loading && currentChildConsents.length > 0 && (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Consent Type</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Granted At</TableHead>
                          <TableHead>Revoked At</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {currentChildConsents.map((consent) => {
                          const status = getConsentStatus(consent);
                          const StatusIcon = status.icon;
                          return (
                            <TableRow key={`${consent.child_id}-${consent.consent_type}`}>
                              <TableCell className="font-medium">
                                {CONSENT_TYPE_LABELS[consent.consent_type] ||
                                  consent.consent_type}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {CONSENT_TYPE_DESCRIPTIONS[
                                  consent.consent_type
                                ] || "No description available"}
                              </TableCell>
                              <TableCell>
                                <Badge className={status.className}>
                                  <StatusIcon className="w-3 h-3 mr-1" />
                                  {status.label}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-sm">
                                {formatDate(consent.granted_at)}
                              </TableCell>
                              <TableCell className="text-sm">
                                {formatDate(consent.revoked_at)}
                              </TableCell>
                              <TableCell>
                                {consent.granted && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      revokeConsent(
                                        consent.child_id,
                                        consent.consent_type,
                                      )
                                    }
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  >
                                    Revoke
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}

                  {/* No Consents Message */}
                  {!loading && currentChildConsents.length === 0 && (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        No consent records found for {currentChild.name}.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ParentConsentManager;