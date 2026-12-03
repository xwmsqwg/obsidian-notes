# Filter

### 1. 拦截路径

![[Pasted image 20260929185409.png]]

> 这是 Servlet Filter 的路径规则，别和 Spring MVC 的拦截器路径规则混用。例如这里的 `/*` 匹配所有路径，不是只匹配一级。

---

### 2. 拦截流程

- 调用 `chain.doFilter(request, response)`：继续执行后续 Filter 或目标资源。调用正常返回后，当前 Filter 再执行调用之后的代码。
- 不调用 `chain.doFilter()`：后续 Filter 和目标资源不会执行。当前方法的剩余语句是否执行，由 `return`、分支和异常等 Java 控制流程决定。

![[Pasted image 20260929213140.png]]

---

### 3. 过滤器顺序

顺序取决于注册方式，**不要依赖类名排序**。在 Spring Boot 中用 `FilterRegistrationBean` 注册时，可用 `setOrder(int)` 显式指定顺序，数值越小优先级越高。

参考：[Spring Boot RegistrationBean API](https://docs.spring.io/spring-boot/3.5/api/java/org/springframework/boot/web/servlet/RegistrationBean.html#setOrder(int))

---
