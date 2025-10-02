import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import "./App.css";
import { Button } from "primereact/button";
import { OverlayPanel } from "primereact/overlaypanel";
import "primeicons/primeicons.css";

interface products {
  id: number;
  title: string;
  place_of_origin: string;
  artist_display: string;
  inscriptions: string | null;
  date_start: number;
  date_end: number;
}

const App = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [products, setProducts] = useState<products[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<products[]>([]);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPage, setTotalPage] = useState<number>(0);
  const op = useRef<OverlayPanel>(null);

  useEffect(() => {
    setLoading(true);
    axios
      .get("https://api.artic.edu/api/v1/artworks?page=1")
      .then((res) => {
        setTotalRecords(res.data.pagination.total);
        setProducts(res.data.data);
        setTotalPage(res.data.pagination.total_pages);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const template = {
    layout:
      "FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport",
    FirstPageLink: () => {
      const handleClick = () => {
        handlePageChange(0);
      };
      return (
        <Button
          type="button"
          style={{ marginRight: "0.25rem" }}
          className="py-0.5 px-2 rounded border bg-gray-100"
          onClick={handleClick}
          disabled={currentPage === 1}
          icon="pi pi-angle-double-left"
        />
      );
    },
    PrevPageLink: () => {
      const handleClick = () => {
        handlePageChange(currentPage - 2);
      };
      return (
        <Button
          type="button"
          style={{ marginRight: "0.25rem" }}
          className="py-0.5 px-2 rounded border bg-gray-100"
          onClick={handleClick}
          disabled={currentPage === 1}
          icon="pi pi-angle-left"
        />
      );
    },
    PageLinks: (options: any) => {
      const { page, totalPages } = options;

      if (page === 0 || page === 1) {
        return (
          <Button
            type="button"
            style={{ marginRight: "0.25rem" }}
            className={`py-0.5 px-2 rounded border bg-gray-100`}
            onClick={() => handlePageChange(page)}
          >
            {page + 1}
          </Button>
        );
      }
      if (page === 3) {
        return (
          <Button
            type="button"
            style={{ marginRight: "0.25rem" }}
            className={`py-0.5 px-2 rounded border bg-gray-100`}
            onClick={() => handlePageChange(totalPages - 2)}
          >
            {totalPages - 1}
          </Button>
        );
      }
      if (page === 4) {
        return (
          <Button
            type="button"
            style={{ marginRight: "0.25rem" }}
            className={`py-0.5 px-2 rounded border bg-gray-100`}
            onClick={() => handlePageChange(totalPages - 1)}
          >
            {totalPages}
          </Button>
        );
      }

      return (
        <span className="ml-1 mr-2 text-gray-600 text-2xl select-none">
          ...
        </span>
      );
    },
    NextPageLink: () => {
      const handleClick = () => {
        handlePageChange(currentPage);
      };
      return (
        <Button
          type="button"
          style={{ marginRight: "0.25rem" }}
          className="py-0.5 px-2 rounded border bg-gray-100"
          onClick={handleClick}
          disabled={currentPage === totalPage}
          icon="pi pi-angle-right"
        />
      );
    },
    LastPageLink: () => {
      const handleClick = () => {
        handlePageChange(totalPage - 1);
      };
      return (
        <Button
          type="button"
          style={{ marginRight: "2rem" }}
          className="py-0.5 px-2 rounded border bg-gray-100"
          onClick={handleClick}
          disabled={currentPage === totalPage}
          icon="pi pi-angle-double-right"
        />
      );
    },
  };

  const handleSelection = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = e.target as HTMLFormElement;
    const selectRowsNumber = form["select-rows-number"] as HTMLInputElement;
    const select = parseInt(selectRowsNumber.value);
    if (select <= 12) setSelectedProducts(products.slice(0, select));
    else {
      setSelectedProducts(products);
      const pageNumber = Math.ceil(select / 12);
      for (let i = 2; i <= pageNumber; i++) {
        const productsNumber = select - (i - 1) * 12;
        axios
          .get(`https://api.artic.edu/api/v1/artworks?page=${i}`)
          .then((res) => {
            if (productsNumber >= 12) {
              setSelectedProducts((prev) => [...prev, ...res.data.data]);
            } else {
              setSelectedProducts((prev) => [
                ...prev,
                ...res.data.data.slice(0, productsNumber),
              ]);
            }
          })
          .catch((err) => console.error(err));
      }
    }
  };

  const handlePageChange = (page: number) => {
    setLoading(true);
    axios
      .get(`https://api.artic.edu/api/v1/artworks?page=${page + 1}`)
      .then((res) => {
        setTotalRecords(res.data.pagination.total);
        setProducts(res.data.data);
        setCurrentPage(page ? page + 1 : 1);
      })
      .catch((err) => console.error(err))
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <>
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-center text-4xl font-semibold">Paginated Table</h1>

        <div className="p-2.5">
          <OverlayPanel
            ref={op}
            className="bg-white rounded border shadow-md p-2 bg-white z-10"
          >
            <form
              onSubmit={handleSelection}
              className="flex flex-col rounded gap-1 justify-center"
            >
              <input
                type="text"
                placeholder="Select rows..."
                className="bg-white border border-black px-4 py-1 rounded-md"
                name="select-rows-number"
              />

              <div className="flex justify-end">
                <button
                  className="border rounded py-2 cursor-pointer px-4 w-fit"
                  onClick={(e) => op.current?.toggle(e)}
                  type="submit"
                >
                  Submit
                </button>
              </div>
            </form>
          </OverlayPanel>
        </div>

        <div className="p-4 rounded-lg shadow-md">
          <DataTable
            loading={loading}
            className="border p-2.5 rounded-md"
            value={products}
            size="normal"
            lazy
            showGridlines
            paginator
            rows={12}
            selectionMode="checkbox"
            totalRecords={totalRecords}
            selection={selectedProducts}
            onSelectionChange={(e) => setSelectedProducts(e.value)}
            onPage={(e) => handlePageChange(e.page ?? 0)}
            tableStyle={{
              minWidth: "50rem",
            }}
            paginatorTemplate={template}
            currentPageReportTemplate={`Showing ${currentPage} of ${totalPage} pages`}
          >
            <Column selectionMode="multiple" className="w-[4%]"></Column>
            <Column
              field="title"
              header={
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    className="button-sm"
                    icon="pi pi-angle-down"
                    onClick={(e) => op.current?.toggle(e)}
                  />
                  <span>Title</span>
                </div>
              }
              className="w-[16%]"
            ></Column>
            <Column
              field="place_of_origin"
              header="Place Of Origin"
              className="w-[16%]"
            ></Column>
            <Column
              field="artist_display"
              header="Artist Display"
              className="w-[16%]"
            ></Column>
            <Column
              field="inscriptions"
              header="Inscriptions"
              className="w-[16%]"
            ></Column>
            <Column
              field="date_start"
              header="Date Start"
              className="w-[16%]"
            ></Column>
            <Column
              field="date_end"
              header="Date End"
              className="w-[16%]"
            ></Column>
          </DataTable>
        </div>
      </div>
    </>
  );
};

export default App;
