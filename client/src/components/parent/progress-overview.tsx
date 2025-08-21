import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Download, Calculator, BookOpen, Microscope, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ProgressOverview() {
  const { toast } = useToast();

  const subjects = [
    {
      name: "Mathematics",
      level: "Grade 3 Level",
      progress: 85,
      icon: Calculator,
      color: "blue",
      testId: "math"
    },
    {
      name: "Literacy",
      level: "Grade 4 Level",
      progress: 92,
      icon: BookOpen,
      color: "green",
      testId: "literacy"
    },
    {
      name: "Science",
      level: "Grade 3 Level",
      progress: 78,
      icon: Microscope,
      color: "purple",
      testId: "science"
    },
    {
      name: "Social Studies",
      level: "Grade 3 Level",
      progress: 88,
      icon: Globe,
      color: "orange",
      testId: "social-studies"
    }
  ];

  const colorClasses = {
    blue: { bg: "bg-blue-100", icon: "text-blue-600", progress: "bg-blue-600" },
    green: { bg: "bg-green-100", icon: "text-green-600", progress: "bg-green-600" },
    purple: { bg: "bg-purple-100", icon: "text-purple-600", progress: "bg-purple-600" },
    orange: { bg: "bg-orange-100", icon: "text-orange-600", progress: "bg-orange-600" }
  };

  const exportReport = () => {
    try {
      // Generate CSV content
      const csvHeader = "Subject,Grade Level,Progress\n";
      const csvContent = subjects.map(subject => 
        `${subject.name},${subject.level},${subject.progress}%`
      ).join('\n');
      
      const fullCSV = csvHeader + csvContent;
      
      // Create and download file
      const blob = new Blob([fullCSV], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `learning-progress-report-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Report Exported! 📊",
        description: "Your learning progress report has been downloaded successfully.",
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: "Export Failed",
        description: "There was an error exporting your report. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-nunito font-bold text-xl" data-testid="text-progress-title">Learning Progress</h3>
          <Button 
            onClick={exportReport}
            className="bg-coral hover:bg-red-600 text-white"
            data-testid="button-export-report"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
        
        <div className="space-y-6">
          {subjects.map((subject, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 ${colorClasses[subject.color].bg} rounded-xl flex items-center justify-center`}>
                  <subject.icon className={`w-5 h-5 ${colorClasses[subject.color].icon}`} />
                </div>
                <div>
                  <p className="font-medium" data-testid={`${subject.testId}-name`}>{subject.name}</p>
                  <p className="text-sm text-gray-500" data-testid={`${subject.testId}-level`}>{subject.level}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-32 relative">
                  <Progress 
                    value={subject.progress} 
                    className="h-2"
                    data-testid={`${subject.testId}-progress`}
                  />
                </div>
                <span className="text-sm font-medium min-w-[3rem]" data-testid={`${subject.testId}-percentage`}>
                  {subject.progress}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
