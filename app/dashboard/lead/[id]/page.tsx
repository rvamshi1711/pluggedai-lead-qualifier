import React from 'react';
import { db } from '../../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import LeadDetailClientPage from './lead-detail-client-page';
import { notFound } from 'next/navigation';

interface PageProps {
  params: {
    id: string;
  };
}

// This is a React Server Component
const LeadDetailPage = async ({ params }: PageProps) => {
  const fetchLead = async () => {
    const docRef = doc(db, 'leadDetails', params.id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      // Convert Timestamp to a serializable format (ISO string)
      const submittedAt = data.submittedAt?.toDate().toISOString();
      return { ...data, id: docSnap.id, submittedAt };
    } else {
      return null;
    }
  };

  const lead = await fetchLead();

  if (!lead) {
    // This will render the not-found.tsx file if you have one, or a default 404 page
    notFound();
  }

  // The client component receives the serializable lead data
  return <LeadDetailClientPage lead={lead as any} />;
};

export default LeadDetailPage;