import express from "express";

let app = express();
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const GLobaldata = [
  { id: 1, savol: "5+5 nechchi?", a_variant: "10", b_variant: "45", c_variant: "25", d_variant: "50", variantijavob: "A" },
];

const AdminsData = [
  { id: 1, login: "admin", tel: "admin" },
  { id: 2, login: "admin2", tel: "admin2" },
];

const UserData = [];

app.get("/", (req, res) => {
  res.render("menu");
});

app.get("/admin", (req, res) => {
  res.render("admin", { data: GLobaldata });
});

app.get("/users", (req, res) => {
  res.render("users", { data: UserData });
});

app.post("/checkadmin", (req, res) => {
  const { login, tel } = req.body;
  const admin = AdminsData.find((a) => a.login === login && a.tel === tel);

  if (admin) {
    return res.redirect("/admin");
  }

  const user = {
    id: UserData.length + 1,
    name: login,
    tel,
    step: 0,
    togri: 0,
    notogri: 0,
  };

  UserData.push(user);
  res.redirect(`/test?userId=${user.id}`);
});

app.get("/test", (req, res) => {
  const userId = req.query.userId;
  const user = UserData.find((u) => u.id == userId);

  if (!user || GLobaldata.length === 0) {
    return res.render("test", { data: [{ id: "Ma’lumot yo‘q" }], user: {} });
  }

  const currentTest = GLobaldata[user.step];
  res.render("test", { data: currentTest, user });
});

app.post("/checktest", (req, res) => {
  const { userdata } = req.query;
  const { checked } = req.body;

  const user = UserData.find((u) => u.id == userdata);
  const test = GLobaldata[user.step];

  if (test.variantijavob === checked) {
    user.togri++;
  } else {
    user.notogri++;
  }

  user.step++;

  if (user.step >= GLobaldata.length) {
    return res.render("natija", { data: user });
  }

  res.render("test", { data: GLobaldata[user.step], user });
});

app.post("/testadd", (req, res) => {
  const { savol, a_variant, b_variant, c_variant, d_variant, variantijavob } = req.body;
  const id = GLobaldata.length ? GLobaldata[GLobaldata.length - 1].id + 1 : 1;
  GLobaldata.push({ id, savol, a_variant, b_variant, c_variant, d_variant, variantijavob });
  res.redirect("/admin");
});

app.get("/edit/:id", (req, res) => {
  const id = req.params.id;
  const dataid = GLobaldata.filter((v) => v.id == id);
  res.render("edit", { data: dataid });
});

app.post("/edit/:id", (req, res) => {
  const id = req.params.id;
  const i = GLobaldata.findIndex((v) => v.id == id);
  GLobaldata[i] = { ...GLobaldata[i], ...req.body };
  res.redirect("/admin");
});

app.get("/delete/:id", (req, res) => {
  const id = req.params.id;
  const test = GLobaldata.find((v) => v.id == id);
  res.render("delete", { data: [test] });
});

app.post("/delete/:id", (req, res) => {
  const id = req.params.id;
  const index = GLobaldata.findIndex((v) => v.id == id);
  if (index !== -1) GLobaldata.splice(index, 1);
  res.redirect("/admin");
});

// ✅ yangi route: natijadan keyin asosiy menyuga qaytish tugmasi bilan
app.get("/natija/:id", (req, res) => {
  const user = UserData.find((u) => u.id == req.params.id);
  if (!user) return res.redirect("/");
  res.render("natija", { data: user });
});

app.listen(3000, () => console.log("Server ishlayapti: http://localhost:3000"));
