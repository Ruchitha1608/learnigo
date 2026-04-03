"use client";
import { Button } from "@/components/ui/button";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  nextPage: () => void;
  prevPage: () => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  nextPage,
  prevPage,
}) => {
  return (
    <div className="flex items-center justify-between">
      <Button
        onClick={prevPage}
        disabled={currentPage === 1}
        variant="outline"
        className="border-border-primary"
      >
        Previous
      </Button>
      
      <span className="text-sm text-text-muted">
        Page {currentPage > totalPages ? totalPages : currentPage} of {totalPages}
      </span>
      
      <Button
        onClick={nextPage}
        disabled={currentPage === totalPages}
        variant="outline"
        className="border-border-primary"
      >
        Next
      </Button>
    </div>
  );
};

export default Pagination;
