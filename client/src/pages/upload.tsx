import { DocumentUpload } from "@/components/DocumentUpload";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Clock, CheckCircle, AlertCircle } from "lucide-react";
import type { LeaseDocument } from "@shared/schema";

export default function Upload() {
  const { data: documents, isLoading } = useQuery<LeaseDocument[]>({
    queryKey: ["/api/documents"],
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "processing":
        return <Clock className="w-4 h-4 text-accent" />;
      case "completed":
        return <CheckCircle className="w-4 h-4 text-secondary" />;
      case "failed":
        return <AlertCircle className="w-4 h-4 text-destructive" />;
      default:
        return <FileText className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "processing":
        return "bg-accent/10 text-accent";
      case "completed":
        return "bg-secondary/10 text-secondary";
      case "failed":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <DocumentUpload />
        
        <Card>
          <CardHeader>
            <CardTitle>Processing Queue</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="animate-pulse space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-gray-200 rounded"></div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {documents?.slice(0, 5).map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(doc.processingStatus || "pending")}
                      <div>
                        <p className="text-sm font-medium text-gray-900">{doc.filename}</p>
                        <p className="text-xs text-gray-500">{doc.documentType}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className={getStatusColor(doc.processingStatus || "pending")}>
                      {doc.processingStatus || "Pending"}
                    </Badge>
                  </div>
                ))}
                
                {(!documents || documents.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    No documents uploaded yet. Upload your first lease document to get started.
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
