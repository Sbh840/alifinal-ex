'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useAppContext } from '@/context/AppContext';
import { useRouter } from 'next/navigation';
import { VerificationData } from '@/app/business-verification/page';

interface ReviewStepProps {
  onBack: () => void;
  data: VerificationData;
}

export function ReviewStep({ onBack, data }: ReviewStepProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<'success' | 'error' | null>(null);
  const [existingVerification, setExistingVerification] = useState<any | null>(null);
  const { user, isAuthenticated, isUserLoading } = useAppContext();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isUserLoading, router]);

  useEffect(() => {
    // fetch any existing verification for current user
    const fetchExisting = async () => {
      if (!user) return;
      try {
        const res = await fetch('/api/verifications');
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setExistingVerification(data[0]);
        }
      } catch (err) {
        console.error('fetch existing verification error', err);
      }
    };

    fetchExisting();
  }, [user]);

  const handleSubmit = async () => {
    setIsSubmitting(true);

    if (!user) {
      setIsSubmitting(false);
      return;
    }

    try {
      // upload files first (if present)
      let certificateUrl: string | null = null;
      let taxIdUrl: string | null = null;

      if (data.certificate) {
        const uploaded = await (await import('@/lib/upload')).uploadFile(data.certificate as File);
        certificateUrl = uploaded;
      }
      if (data.taxId) {
        const uploaded = await (await import('@/lib/upload')).uploadFile(data.taxId as File);
        taxIdUrl = uploaded;
      }

      const verificationData = {
        companyName: data.companyName,
        registrationNumber: data.registrationNumber,
        address: data.address,
        certificateUrl,
        taxIdUrl,
      };

      const response = await fetch('/api/verifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(verificationData),
      });

      if (response.ok) {
        setSubmissionStatus('success');
      } else {
        setSubmissionStatus('error');
      }
    } catch (error) {
      console.error('verification submit error', error);
      setSubmissionStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isUserLoading || !isAuthenticated) {
    return <div className="flex h-screen items-center justify-center">Loading...</div>;
  }

  return (
    <div className="mx-auto max-w-lg">
      <h2 className="mb-6 text-center text-2xl font-bold">Review & Submit</h2>

      {/* If user already has a verification show its status */}
      {existingVerification ? (
        <div className="space-y-4 rounded-lg border bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Verification status</h3>
            <span className={`capitalize font-semibold ${existingVerification.status === 'pending' ? 'text-yellow-500' : existingVerification.status === 'approved' ? 'text-green-500' : 'text-red-500'}`}>
              {existingVerification.status}
            </span>
          </div>
          <p className="text-sm text-gray-500">Company: {existingVerification.company_name}</p>
          <p className="text-sm text-gray-500">Registration Number: {existingVerification.registration_number}</p>
          <p className="text-sm text-gray-500">Address: {existingVerification.address}</p>

          <div>
            <h4 className="font-medium mt-4">Uploaded documents</h4>
            {existingVerification.certificate_url ? (
              <a href={existingVerification.certificate_url} target="_blank" rel="noreferrer" className="text-sm text-primary underline">View Certificate</a>
            ) : (
              <p className="text-sm text-gray-500">No certificate uploaded</p>
            )}
            {existingVerification.tax_id_url ? (
              <div className="mt-2"><a href={existingVerification.tax_id_url} target="_blank" rel="noreferrer" className="text-sm text-primary underline">View Tax ID</a></div>
            ) : null}
          </div>

          {existingVerification.admin_message && (
            <div className="mt-4 p-3 bg-gray-50 border rounded text-sm">
              <strong>Admin note:</strong>
              <div>{existingVerification.admin_message}</div>
            </div>
          )}

          {existingVerification.status === 'rejected' && (
            <div className="mt-4 flex justify-end">
              <Button variant="outline" onClick={() => setExistingVerification(null)}>Resubmit</Button>
            </div>
          )}
        </div>
      ) : submissionStatus === 'success' ? (
        <div className="text-center">
          <p className="text-green-500">Verification submitted successfully!</p>
          <p>An admin will review your submission.</p>
        </div>
      ) : (
        <>
          <div className="space-y-4 rounded-lg border bg-white p-6">
            <div>
              <h3 className="font-medium">Business Information</h3>
              <p>Company Name: {data.companyName}</p>
              <p>Business Registration Number: {data.registrationNumber}</p>
              <p>Business Address: {data.address}</p>
            </div>
            <div>
              <h3 className="font-medium">Uploaded Documents</h3>
              <p>Certificate of Incorporation: {data.certificate?.name}</p>
              <p>Proof of Tax ID: {data.taxId?.name}</p>
            </div>
          </div>
          {submissionStatus === 'error' && (
            <p className="mt-4 text-center text-red-500">Error submitting verification. Please try again.</p>
          )}
          <div className="mt-8 flex justify-between">
            <Button variant="outline" onClick={onBack} disabled={isSubmitting}>Back</Button>
            <Button onClick={handleSubmit} disabled={isSubmitting || !isAuthenticated}>
              {isSubmitting ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
