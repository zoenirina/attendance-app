"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Modal,
  ModalTrigger,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalFooter,
  ModalClose,
} from "@/components/responsive-modal";
import { Upload, FileText, X } from "lucide-react";

const schema = z.object({
  justificatif: z.any().optional(),
  notes: z.string().nullable().optional(),
});

export function AddEditAbsenceDialog({ absence, children }) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      notes: absence.notes ?? "",
      justificatif: null,
    },
  });

  const onSubmit = async (values) => {
    try {
      const formData = new FormData();
      if (values.justificatif?.[0]) {
        formData.append("file", values.justificatif[0]);
      }
      formData.append("notes", values.notes ?? "");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API}/pointage/${absence.id}/justificatif`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (res.ok) toast.success("Justificatif enregistré")
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de l'enregistrement")
    }
  };

  return (
    <Modal modal={false}>
      <ModalTrigger asChild>{children}</ModalTrigger>

      <ModalContent>
        <ModalHeader>
          <ModalTitle>Justifier l'absence</ModalTitle>
        </ModalHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

            <FormField
            control={form.control}
            name="justificatif"
            render={({ field }) => {
                const file = field.value?.[0];
                return (
                <FormItem>
                    <FormLabel>Justificatif</FormLabel>

                    <FormControl>
                    <label
                        htmlFor="justificatif-upload"
                        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#00B383] transition-colors cursor-pointer block"
                    >
                        <input
                        id="justificatif-upload"
                        type="file"
                        className="hidden"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => field.onChange(e.target.files)}
                        />

                        {!file ? (
                        <>
                            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">
                            Télécharger un justificatif (optionnel)
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                            PDF, JPG, PNG – max 5 Mo
                            </p>
                        </>
                        ) : (
                        <div className="flex items-center justify-between bg-gray-50 px-4 py-3 rounded-lg">
                            <div className="flex items-center gap-2">
                            <FileText className="w-5 h-5 text-[#00B383]" />
                            <span className="text-sm text-gray-700 truncate max-w-[200px]">
                                {file.name}
                            </span>
                            </div>

                            <button
                            type="button"
                            onClick={() => field.onChange(null)}
                            className="text-gray-400 hover:text-red-500"
                            >
                            <X className="w-4 h-4" />
                            </button>
                        </div>
                        )}
                    </label>
                    </FormControl>

                    <FormMessage />
                </FormItem>
                );
            }}
            />


            {/* Notes */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Note</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Motif de l'absence..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <ModalFooter className="flex justify-end gap-2">
              <ModalClose asChild>
                <Button variant="outline">Annuler</Button>
              </ModalClose>
              <Button type="submit">Enregistrer</Button>
            </ModalFooter>

          </form>
        </Form>
      </ModalContent>
    </Modal>
  );
}
